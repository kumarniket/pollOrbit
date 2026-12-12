# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api.spec.ts >> PollOrbit API audit >> Environment: Live (https://pollorbit.onrender.com) >> Location APIs return the complete India district catalog
- Location: api.spec.ts:67:7

# Error details

```
Error: expect(received).toHaveLength(expected)

Expected length: 36
Received length: 28
Received array:  [{"id": 1, "name": "Andhra Pradesh"}, {"id": 2, "name": "Arunachal Pradesh"}, {"id": 3, "name": "Assam"}, {"id": 4, "name": "Bihar"}, {"id": 5, "name": "Chhattisgarh"}, {"id": 6, "name": "Goa"}, {"id": 7, "name": "Gujarat"}, {"id": 8, "name": "Haryana"}, {"id": 9, "name": "Himachal Pradesh"}, {"id": 10, "name": "Jharkhand"}, …]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | import { config } from './base.config';
  3   | 
  4   | const environments = [
  5   |   { name: 'Local', ...config.local },
  6   |   { name: 'Live', ...config.live }
  7   | ];
  8   | 
  9   | const documentedOperations = [
  10  |   ['/api/polls', 'post'],
  11  |   ['/api/polls/public', 'get'],
  12  |   ['/api/polls/{pollId}', 'get'],
  13  |   ['/api/polls/my', 'get'],
  14  |   ['/api/polls/voted', 'get'],
  15  |   ['/api/polls/voted/page', 'get'],
  16  |   ['/api/vote', 'post'],
  17  |   ['/api/locations/countries', 'get'],
  18  |   ['/api/locations/countries/{countryId}/states', 'get'],
  19  |   ['/api/locations/states/{stateId}/districts', 'get'],
  20  |   ['/api/analytics/poll/{pollId}', 'get'],
  21  |   ['/api/admin/stats', 'get'],
  22  |   ['/api/admin/users', 'get'],
  23  |   ['/api/admin/users/{userId}/suspend', 'post'],
  24  |   ['/api/admin/polls', 'get'],
  25  |   ['/api/admin/polls/{pollId}', 'delete'],
  26  |   ['/api/admin/users/{userId}/polls', 'get']
  27  | ] as const;
  28  | 
  29  | test.describe('PollOrbit API audit', () => {
  30  |   for (const env of environments) {
  31  |     test.describe(`Environment: ${env.name} (${env.apiUrl})`, () => {
  32  |       test('Health endpoint reports UP', async ({ request }) => {
  33  |         const response = await request.get(`${env.apiUrl}/actuator/health`);
  34  |         expect(response.status()).toBe(200);
  35  |         expect(await response.json()).toMatchObject({ status: 'UP' });
  36  |       });
  37  | 
  38  |       test('Swagger UI and OpenAPI spec expose every HTTP operation', async ({ request }) => {
  39  |         const [uiResponse, specResponse] = await Promise.all([
  40  |           request.get(`${env.apiUrl}/swagger-ui/index.html`),
  41  |           request.get(`${env.apiUrl}/v3/api-docs`)
  42  |         ]);
  43  |         expect(uiResponse.status()).toBe(200);
  44  |         expect(specResponse.status()).toBe(200);
  45  | 
  46  |         const spec = await specResponse.json();
  47  |         expect(spec.info.title).toBe('PollOrbit API');
  48  |         expect(spec.components.securitySchemes.bearerAuth).toMatchObject({
  49  |           type: 'http',
  50  |           scheme: 'bearer'
  51  |         });
  52  | 
  53  |         for (const [path, method] of documentedOperations) {
  54  |           expect(spec.paths[path]?.[method], `${method.toUpperCase()} ${path}`).toBeTruthy();
  55  |         }
  56  |         expect(spec.paths['/api/polls'].post.security).toContainEqual({ bearerAuth: [] });
  57  |       });
  58  | 
  59  |       test('Public polls endpoint returns a paginated JSON response', async ({ request }) => {
  60  |         const response = await request.get(`${env.apiUrl}/api/polls/public?page=0&size=1`);
  61  |         expect(response.status()).toBe(200);
  62  | 
  63  |         const body = await response.json();
  64  |         expect(Array.isArray(body.content)).toBe(true);
  65  |       });
  66  | 
  67  |       test('Location APIs return the complete India district catalog', async ({ request }) => {
  68  |         const countriesResponse = await request.get(`${env.apiUrl}/api/locations/countries`);
  69  |         expect(countriesResponse.status()).toBe(200);
  70  |         const countries = await countriesResponse.json();
  71  |         expect(Array.isArray(countries)).toBe(true);
  72  | 
  73  |         const india = countries.find((country: { name: string }) => country.name === 'India');
  74  |         expect(india, 'India must be present in the country list').toBeTruthy();
  75  | 
  76  |         const statesResponse = await request.get(
  77  |           `${env.apiUrl}/api/locations/countries/${india.id}/states`
  78  |         );
  79  |         expect(statesResponse.status()).toBe(200);
  80  |         const states = await statesResponse.json();
> 81  |         expect(states).toHaveLength(36);
      |                        ^ Error: expect(received).toHaveLength(expected)
  82  | 
  83  |         let districtCount = 0;
  84  |         for (let index = 0; index < states.length; index += 4) {
  85  |           const batch = states.slice(index, index + 4);
  86  |           const responses = await Promise.all(batch.map((state: { id: number }) =>
  87  |             request.get(`${env.apiUrl}/api/locations/states/${state.id}/districts`)
  88  |           ));
  89  | 
  90  |           for (let batchIndex = 0; batchIndex < responses.length; batchIndex += 1) {
  91  |             const response = responses[batchIndex];
  92  |             expect(response.status(), `Districts for ${batch[batchIndex].name}`).toBe(200);
  93  |             const districts = await response.json();
  94  |             expect(Array.isArray(districts)).toBe(true);
  95  |             expect(districts.length, `Districts for ${batch[batchIndex].name}`).toBeGreaterThan(0);
  96  |             districtCount += districts.length;
  97  |           }
  98  |         }
  99  | 
  100 |         expect(districtCount).toBe(790);
  101 |       });
  102 | 
  103 |       test('Protected write and account endpoints reject anonymous requests', async ({ request }) => {
  104 |         const responses = await Promise.all([
  105 |           request.get(`${env.apiUrl}/api/polls/my`),
  106 |           request.get(`${env.apiUrl}/api/polls/voted`),
  107 |           request.get(`${env.apiUrl}/api/admin/stats`),
  108 |           request.post(`${env.apiUrl}/api/polls`, { data: {} }),
  109 |           request.post(`${env.apiUrl}/api/vote`, { data: {} })
  110 |         ]);
  111 | 
  112 |         for (const response of responses) {
  113 |           expect(response.status()).toBe(401);
  114 |         }
  115 |       });
  116 |     });
  117 |   }
  118 | });
  119 | 
```