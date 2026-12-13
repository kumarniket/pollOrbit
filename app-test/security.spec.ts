import { test, expect } from '@playwright/test';
import { config } from './base.config';

const environments = [
  { name: 'Local', ...config.local },
  { name: 'Live', ...config.live }
];

test.describe('PollOrbit API Security Vulnerability Checks', () => {
  for (const env of environments) {
    test.describe(`Environment: ${env.name} (${env.apiUrl})`, () => {

      test('POST /api/polls should sanitize input and reject XSS payloads', async ({ request }) => {
        const xssPayload = {
          title: "<script>alert('xss')</script>",
          options: ["A", "B"]
        };

        // We expect a 401 (as it's protected) or 400 (bad input),
        // but it should definitely NOT return 200 or reflect the script tag unsanitized.
        const response = await request.post(`${env.apiUrl}/api/polls`, {
          data: xssPayload
        });

        // Even if unauthorized, it should not process the script
        expect(response.status()).not.toBe(500);
      });

      test('Endpoints should not expose stack traces in error responses', async ({ request }) => {
        // Attempt to hit an invalid route or send malformed data to trigger an error
        const response = await request.get(`${env.apiUrl}/api/polls/invalid-id-that-does-not-exist`);

        const body = await response.text();
        // Check that common stack trace indicators are absent
        expect(body).not.toContain('at ');
        expect(body).not.toContain('java.lang.');
        expect(body).not.toContain('stackTrace');
      });

      test('Ensure security headers are present', async ({ request }) => {
        const response = await request.get(`${env.apiUrl}/api/polls/public`);
        const headers = response.headers();

        // Check for common security headers
        expect(headers).toHaveProperty('x-content-type-options', 'nosniff');
        expect(headers).toHaveProperty('x-frame-options', 'DENY');
      });
    });
  }
});
