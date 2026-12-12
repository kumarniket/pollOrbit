import { test, expect } from '@playwright/test';

const createdPoll = {
  id: 42,
  title: 'API-backed poll appears in Explore',
  description: 'Created poll used to verify discovery and detail routing.',
  startTime: '2026-12-12T10:00:00Z',
  endTime: '2026-12-13T10:00:00Z',
  createdAt: '2026-12-12T09:00:00Z',
  status: 'LIVE',
  options: [
    { id: 101, optionText: 'Yes' },
    { id: 102, optionText: 'No' },
  ],
  state: { id: 4, name: 'Bihar' },
};

test('Explore displays an API poll and opens that same poll detail', async ({ page }) => {
  await page.route('**/api/polls/public**', route => route.fulfill({
    contentType: 'application/json',
    body: JSON.stringify({
      content: [createdPoll],
      totalElements: 1,
      totalPages: 1,
      number: 0,
      size: 100,
    }),
  }));
  await page.route('**/api/polls/42', route => route.fulfill({
    contentType: 'application/json',
    body: JSON.stringify(createdPoll),
  }));
  await page.route('**/api/analytics/poll/42', route => route.fulfill({
    contentType: 'application/json',
    body: JSON.stringify({
      pollId: 42,
      totalVotes: 3,
      optionVoteCounts: { Yes: 2, No: 1 },
      optionPercentages: { Yes: 66.7, No: 33.3 },
    }),
  }));
  await page.route('**/ws/**', route => route.fulfill({ status: 404 }));

  await page.goto('/explore/');
  await expect(page.getByRole('heading', { name: createdPoll.title })).toBeVisible();

  const pollLink = page.getByRole('link').filter({ hasText: createdPoll.title });
  await expect(pollLink).toHaveAttribute('href', /\/poll\/?\?id=42$/);
  await pollLink.click();

  await expect(page).toHaveURL(/\/poll\/?\?id=42$/);
  await expect(page.getByRole('heading', { name: createdPoll.title, exact: true })).toBeVisible();
  await expect(page.getByText('Bihar', { exact: true })).toBeVisible();
});
