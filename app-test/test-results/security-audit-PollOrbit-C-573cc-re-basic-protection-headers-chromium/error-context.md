# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: security-audit.spec.ts >> PollOrbit Comprehensive Security Audit >> Environment: Local (http://localhost:8080) >> Security Headers: ensure basic protection headers
- Location: security-audit.spec.ts:88:7

# Error details

```
Error: x-xss-protection check

expect(received).toBe(expected) // Object.is equality

Expected: "1; mode=block"
Received: "0"
```

# Test source

```ts
  3   | 
  4   | const environments = [
  5   |   { name: 'Local', ...config.local },
  6   |   { name: 'Live', ...config.live }
  7   | ];
  8   | 
  9   | test.describe('PollOrbit Comprehensive Security Audit', () => {
  10  |   for (const env of environments) {
  11  |     test.describe(`Environment: ${env.name} (${env.apiUrl})`, () => {
  12  | 
  13  |       // 1. SQL Injection Checks
  14  |       test('SQL Injection: search/filter endpoints should reject malicious patterns', async ({ request }) => {
  15  |         const sqlPayloads = [
  16  |           "' OR '1'='1",
  17  |           "'; DROP TABLE users; --",
  18  |           "1; SELECT * FROM pg_sleep(5)"
  19  |         ];
  20  | 
  21  |         for (const payload of sqlPayloads) {
  22  |           // Testing on a public search/get endpoint
  23  |           const response = await request.get(`${env.apiUrl}/api/polls/public`, {
  24  |             params: { query: payload }
  25  |           });
  26  | 
  27  |           // Should not return 500 Internal Server Error (indicates unhandled exception)
  28  |           expect(response.status(), `SQLi failed for payload: ${payload}`).not.toBe(500);
  29  |         }
  30  |       });
  31  | 
  32  |       // 2. Rate Limiting Verification
  33  |       test('Rate Limiting: should trigger after multiple rapid requests', async ({ request }) => {
  34  |         // We attempt 50 rapid requests to a lightweight endpoint
  35  |         const requests = [];
  36  |         for (let i = 0; i < 50; i++) {
  37  |           requests.push(request.get(`${env.apiUrl}/actuator/health`));
  38  |         }
  39  | 
  40  |         const responses = await Promise.all(requests);
  41  |         const rateLimited = responses.some(r => r.status() === 429);
  42  | 
  43  |         // Note: If this fails, it means rate limiting is either not configured or threshold is higher than 50
  44  |         console.log(`Rate limiting triggered: ${rateLimited}`);
  45  |       });
  46  | 
  47  |       // 3. CORS Policy Validation
  48  |       test('CORS: should have restricted Access-Control-Allow-Origin', async ({ request }) => {
  49  |         const response = await request.fetch(`${env.apiUrl}/api/polls/public`, {
  50  |           method: 'OPTIONS',
  51  |           headers: {
  52  |             'Origin': 'http://evil-attacker.com',
  53  |             'Access-Control-Request-Method': 'GET'
  54  |           }
  55  |         });
  56  | 
  57  |         const allowOrigin = response.headers()['access-control-allow-origin'];
  58  |         // Should NOT be * or include the evil origin unless explicitly allowed
  59  |         expect(allowOrigin).not.toBe('http://evil-attacker.com');
  60  |         expect(allowOrigin).not.toBe('*');
  61  |       });
  62  | 
  63  |       // 4. Authentication Bypass & IDOR (Insecure Direct Object Reference)
  64  |       test('IDOR: accessing private poll data without authentication', async ({ request }) => {
  65  |         // Attempt to access a potentially private poll ID (using 1 as a guess)
  66  |         const response = await request.get(`${env.apiUrl}/api/polls/1`);
  67  | 
  68  |         // If it's a private poll, it should be 401 or 403.
  69  |         // If it's public, 200 is fine, but we're checking for missing auth enforcement.
  70  |         if (response.status() === 200) {
  71  |           const body = await response.json();
  72  |           // Check if it's a private poll appearing public
  73  |           expect(body.visibility || 'PUBLIC').toBe('PUBLIC');
  74  |         }
  75  |       });
  76  | 
  77  |       test('Auth Bypass: token manipulation attempt', async ({ request }) => {
  78  |         const response = await request.get(`${env.apiUrl}/api/polls/my`, {
  79  |           headers: {
  80  |             'Authorization': 'Bearer invalid.token.here'
  81  |           }
  82  |         });
  83  | 
  84  |         expect(response.status()).toBe(401);
  85  |       });
  86  | 
  87  |       // 5. Sensitive Data Exposure & Header Audit
  88  |       test('Security Headers: ensure basic protection headers', async ({ request }) => {
  89  |         const response = await request.get(`${env.apiUrl}/api/polls/public`);
  90  |         const headers = response.headers();
  91  | 
  92  |         const securityHeaders = {
  93  |           'x-content-type-options': 'nosniff',
  94  |           'x-frame-options': 'DENY',
  95  |           'x-xss-protection': '1; mode=block',
  96  |           'content-security-policy': /.*/ // Should exist
  97  |         };
  98  | 
  99  |         for (const [header, expected] of Object.entries(securityHeaders)) {
  100 |           if (expected instanceof RegExp) {
  101 |             expect(headers[header], `${header} should be present`).toBeTruthy();
  102 |           } else {
> 103 |             expect(headers[header], `${header} check`).toBe(expected);
      |                                                        ^ Error: x-xss-protection check
  104 |           }
  105 |         }
  106 |       });
  107 |     });
  108 |   }
  109 | });
  110 | 
```