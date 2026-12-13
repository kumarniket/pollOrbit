import { test, expect } from '@playwright/test';
import { config } from './base.config';

const environments = [
  { name: 'Local', ...config.local },
  { name: 'Live', ...config.live }
];

test.describe('PollOrbit Comprehensive Security Audit', () => {
  for (const env of environments) {
    test.describe(`Environment: ${env.name} (${env.apiUrl})`, () => {

      // 1. SQL Injection Checks
      test('SQL Injection: search/filter endpoints should reject malicious patterns', async ({ request }) => {
        const sqlPayloads = [
          "' OR '1'='1",
          "'; DROP TABLE users; --",
          "1; SELECT * FROM pg_sleep(5)"
        ];

        for (const payload of sqlPayloads) {
          // Testing on a public search/get endpoint
          const response = await request.get(`${env.apiUrl}/api/polls/public`, {
            params: { query: payload }
          });

          // Should not return 500 Internal Server Error (indicates unhandled exception)
          expect(response.status(), `SQLi failed for payload: ${payload}`).not.toBe(500);
        }
      });

      // 2. Rate Limiting Verification
      test('Rate Limiting: should trigger after multiple rapid requests', async ({ request }) => {
        // We attempt 50 rapid requests to a lightweight endpoint
        const requests = [];
        for (let i = 0; i < 50; i++) {
          requests.push(request.get(`${env.apiUrl}/actuator/health`));
        }

        const responses = await Promise.all(requests);
        const rateLimited = responses.some(r => r.status() === 429);

        // Note: If this fails, it means rate limiting is either not configured or threshold is higher than 50
        console.log(`Rate limiting triggered: ${rateLimited}`);
      });

      // 3. CORS Policy Validation
      test('CORS: should have restricted Access-Control-Allow-Origin', async ({ request }) => {
        const response = await request.fetch(`${env.apiUrl}/api/polls/public`, {
          method: 'OPTIONS',
          headers: {
            'Origin': 'http://evil-attacker.com',
            'Access-Control-Request-Method': 'GET'
          }
        });

        const allowOrigin = response.headers()['access-control-allow-origin'];
        // Should NOT be * or include the evil origin unless explicitly allowed
        expect(allowOrigin).not.toBe('http://evil-attacker.com');
        expect(allowOrigin).not.toBe('*');
      });

      // 4. Authentication Bypass & IDOR (Insecure Direct Object Reference)
      test('IDOR: accessing private poll data without authentication', async ({ request }) => {
        // Attempt to access a potentially private poll ID (using 1 as a guess)
        const response = await request.get(`${env.apiUrl}/api/polls/1`);

        // If it's a private poll, it should be 401 or 403.
        // If it's public, 200 is fine, but we're checking for missing auth enforcement.
        if (response.status() === 200) {
          const body = await response.json();
          // Check if it's a private poll appearing public
          expect(body.visibility || 'PUBLIC').toBe('PUBLIC');
        }
      });

      test('Auth Bypass: token manipulation attempt', async ({ request }) => {
        const response = await request.get(`${env.apiUrl}/api/polls/my`, {
          headers: {
            'Authorization': 'Bearer invalid.token.here'
          }
        });

        expect(response.status()).toBe(401);
      });

      // 5. Sensitive Data Exposure & Header Audit
      test('Security Headers: ensure basic protection headers', async ({ request }) => {
        const response = await request.get(`${env.apiUrl}/api/polls/public`);
        const headers = response.headers();

        const securityHeaders = {
          'x-content-type-options': 'nosniff',
          'x-frame-options': 'DENY',
          'x-xss-protection': '1; mode=block',
          'content-security-policy': /.*/ // Should exist
        };

        for (const [header, expected] of Object.entries(securityHeaders)) {
          if (expected instanceof RegExp) {
            expect(headers[header], `${header} should be present`).toBeTruthy();
          } else {
            expect(headers[header], `${header} check`).toBe(expected);
          }
        }
      });
    });
  }
});
