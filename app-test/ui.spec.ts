import { test, expect } from '@playwright/test';
import { config } from './base.config';

/**
 * UI Scenario Automation Suite for PollOrbit
 * Using reusable base configuration.
 */

const environments = [
  { name: 'Local', url: config.local.uiUrl },
  { name: 'Live', url: config.live.uiUrl }
];

test.describe('PollOrbit UI Multi-Environment Audit', () => {

  for (const env of environments) {
    test.describe(`Environment: ${env.name} (${env.url})`, () => {

      test.beforeEach(async ({ page }) => {
        await page.goto(env.url);
      });

      test(`TC-UI-${env.name}-01: Validate Homepage`, async ({ page }) => {
        await expect(page).toHaveTitle(/PollOrbit/i);
        console.log(`[${env.name}] Homepage loaded successfully.`);
      });

    });
  }
});
