import { test, expect } from '@playwright/test';

const createdPoll = {
  id: 42,
  title: 'API-backed poll appears in Explore',
  description: 'Created poll used to verify discovery and detail routing.',
  startTime: '2026-12-12T10:00:00Z',
  endTime: '2026-12-13T10:00:00Z',
  createdAt: '2026-12-12T09:00:00Z',
  status: 'LIVE',
  category: 'Technology',
  totalVotes: 2,
  options: [
    { id: 101, optionText: 'Yes' },
    { id: 102, optionText: 'No' },
  ],
  state: { id: 4, name: 'Bihar' },
};
const detailedPoll = {
  ...createdPoll,
  creator: { name: 'Niket Kumar', email: 'niket@example.com' },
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
    body: JSON.stringify(detailedPoll),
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
  const creatorLink = page.getByRole('link', { name: 'Niket Kumar, contact email niket@example.com' });
  await expect(creatorLink).toHaveAttribute('href', 'mailto:niket@example.com');
  await expect(creatorLink).toHaveAttribute('title', 'Email niket@example.com');
});

test('Explore category and quick-sort controls filter and sort polls', async ({ page }) => {
  const technologyPoll = {
    ...createdPoll,
    title: 'Recent technology poll',
    category: 'Technology',
    createdAt: '2026-12-13T09:00:00Z',
    totalVotes: 1,
  };
  const businessPoll = {
    ...createdPoll,
    id: 43,
    title: 'Popular business poll',
    category: 'Business',
    createdAt: '2026-12-12T09:00:00Z',
    totalVotes: 10,
  };

  await page.route('**/api/polls/public**', route => route.fulfill({
    contentType: 'application/json',
    body: JSON.stringify({ content: [technologyPoll, businessPoll] }),
  }));
  await page.goto('/explore/');

  await page.getByRole('button', { name: 'Filters' }).click();
  await page.getByLabel('Category').selectOption('Technology');
  await expect(page.getByRole('heading', { name: technologyPoll.title })).toBeVisible();
  await expect(page.getByRole('heading', { name: businessPoll.title })).toHaveCount(0);

  await page.getByLabel('Category').selectOption('All');
  const pollTitles = page.locator('a[href^="/poll"] h3');
  await expect(pollTitles.first()).toHaveText(technologyPoll.title);

  await page.getByLabel('Sort public polls').selectOption('popular');
  await expect(pollTitles.first()).toHaveText(businessPoll.title);
});

test('Create poll requires and offers a category', async ({ page }) => {
  await page.route('**/api/locations/countries', route => route.fulfill({
    contentType: 'application/json',
    body: '[]',
  }));
  await page.goto('/create/');

  const category = page.getByLabel('Category');
  await expect(category).toHaveJSProperty('required', true);
  await category.selectOption('TECHNOLOGY');
  await expect(category).toHaveValue('TECHNOLOGY');
  await expect(category.locator('option')).toHaveText([
    'Select a category',
    'Technology',
    'Politics',
    'Entertainment',
    'Sports',
    'Business',
    'Science',
    'Lifestyle',
  ]);
});
