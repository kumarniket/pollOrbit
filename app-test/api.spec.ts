import { test, expect } from '@playwright/test';
import { config } from './base.config';

const environments = [
  { name: 'Local', ...config.local },
  { name: 'Live', ...config.live }
];

const documentedOperations = [
  ['/api/polls', 'post'],
  ['/api/polls/public', 'get'],
  ['/api/polls/{pollId}', 'get'],
  ['/api/polls/my', 'get'],
  ['/api/polls/voted', 'get'],
  ['/api/polls/voted/page', 'get'],
  ['/api/vote', 'post'],
  ['/api/users/me', 'put'],
  ['/api/locations/countries', 'get'],
  ['/api/locations/countries/{countryId}/states', 'get'],
  ['/api/locations/states/{stateId}/districts', 'get'],
  ['/api/analytics/poll/{pollId}', 'get'],
  ['/api/admin/stats', 'get'],
  ['/api/admin/users', 'get'],
  ['/api/admin/users/{userId}/suspend', 'post'],
  ['/api/admin/polls', 'get'],
  ['/api/admin/polls/{pollId}', 'delete'],
  ['/api/admin/users/{userId}/polls', 'get']
] as const;

test.describe('PollOrbit API audit', () => {
  for (const env of environments) {
    test.describe(`Environment: ${env.name} (${env.apiUrl})`, () => {
      test('Health endpoint reports UP', async ({ request }) => {
        const response = await request.get(`${env.apiUrl}/actuator/health`);
        expect(response.status()).toBe(200);
        expect(await response.json()).toMatchObject({ status: 'UP' });
      });

      test('Swagger UI and OpenAPI spec expose every HTTP operation', async ({ request }) => {
        const [uiResponse, specResponse] = await Promise.all([
          request.get(`${env.apiUrl}/swagger-ui/index.html`),
          request.get(`${env.apiUrl}/v3/api-docs`)
        ]);
        expect(uiResponse.status()).toBe(200);
        expect(specResponse.status()).toBe(200);

        const spec = await specResponse.json();
        expect(spec.info.title).toBe('PollOrbit API');
        expect(spec.components.securitySchemes.bearerAuth).toMatchObject({
          type: 'http',
          scheme: 'bearer'
        });

        for (const [path, method] of documentedOperations) {
          expect(spec.paths[path]?.[method], `${method.toUpperCase()} ${path}`).toBeTruthy();
        }
        expect(spec.paths['/api/polls'].post.security).toContainEqual({ bearerAuth: [] });
      });

      test('Public polls endpoint returns a paginated JSON response', async ({ request }) => {
        const response = await request.get(`${env.apiUrl}/api/polls/public?page=0&size=1`);
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(Array.isArray(body.content)).toBe(true);
      });

      test('Location APIs return the complete India district catalog', async ({ request }) => {
        const countriesResponse = await request.get(`${env.apiUrl}/api/locations/countries`);
        expect(countriesResponse.status()).toBe(200);
        const countries = await countriesResponse.json();
        expect(Array.isArray(countries)).toBe(true);

        const india = countries.find((country: { name: string }) => country.name === 'India');
        expect(india, 'India must be present in the country list').toBeTruthy();

        const statesResponse = await request.get(
          `${env.apiUrl}/api/locations/countries/${india.id}/states`
        );
        expect(statesResponse.status()).toBe(200);
        const states = await statesResponse.json();
        expect(states).toHaveLength(36);

        let districtCount = 0;
        for (let index = 0; index < states.length; index += 4) {
          const batch = states.slice(index, index + 4);
          const responses = await Promise.all(batch.map((state: { id: number }) =>
            request.get(`${env.apiUrl}/api/locations/states/${state.id}/districts`)
          ));

          for (let batchIndex = 0; batchIndex < responses.length; batchIndex += 1) {
            const response = responses[batchIndex];
            expect(response.status(), `Districts for ${batch[batchIndex].name}`).toBe(200);
            const districts = await response.json();
            expect(Array.isArray(districts)).toBe(true);
            expect(districts.length, `Districts for ${batch[batchIndex].name}`).toBeGreaterThan(0);
            districtCount += districts.length;
          }
        }

        expect(districtCount).toBe(790);
      });

      test('Protected write and account endpoints reject anonymous requests', async ({ request }) => {
        const responses = await Promise.all([
          request.get(`${env.apiUrl}/api/polls/my`),
          request.get(`${env.apiUrl}/api/polls/voted`),
          request.get(`${env.apiUrl}/api/admin/stats`),
          request.put(`${env.apiUrl}/api/users/me`, { data: {} }),
          request.post(`${env.apiUrl}/api/polls`, { data: {} }),
          request.post(`${env.apiUrl}/api/vote`, { data: {} })
        ]);

        for (const response of responses) {
          expect(response.status()).toBe(401);
        }
      });
    });
  }
});
