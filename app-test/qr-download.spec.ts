import { test, expect } from '@playwright/test';

const LONG_POLL_ID = 'PO-1NMQjHYHCttT4h90LXFCb0Z8X_XQbW8o';

const pollWithLongId = {
  id: 999,
  title: 'Long poll ID alignment test',
  description: 'Verifies the downloaded QR card keeps long poll IDs inside the round badge.',
  startTime: '2026-12-12T10:00:00Z',
  endTime: '2026-12-13T10:00:00Z',
  createdAt: '2026-12-12T09:00:00Z',
  status: 'LIVE',
  category: 'Technology',
  totalVotes: 5,
  pollId: LONG_POLL_ID,
  options: [
    { id: 101, optionText: 'Yes' },
    { id: 102, optionText: 'No' },
  ],
  state: { id: 4, name: 'Bihar' },
  creator: { name: 'Niket Kumar', email: 'niket@example.com' },
};

test.describe('QR download alignment (long poll ID)', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/polls?pollId=**', route => route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify(pollWithLongId),
    }));
    await page.route('**/api/analytics/poll/999', route => route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        pollId: LONG_POLL_ID,
        totalVotes: 5,
        optionVoteCounts: { Yes: 3, No: 2 },
        optionPercentages: { Yes: 60.0, No: 40.0 },
      }),
    }));
    await page.route('**/ws/**', route => route.fulfill({ status: 404 }));
  });

  test('share modal preview shows centered Poll ID inside round badge', async ({ page }) => {
    await page.goto(`/poll/?id=${encodeURIComponent(LONG_POLL_ID)}`);
    await expect(page.getByRole('heading', { name: pollWithLongId.title, exact: true })).toBeVisible();

    // Open the share modal
    await page.getByRole('button', { name: 'Share' }).click();
    await expect(page.getByRole('heading', { name: 'Share Poll' })).toBeVisible();

    // Screenshot of the modal preview (QR card with Poll ID badge)
    await page.screenshot({
      path: 'test-results/qr-modal-preview.png',
      fullPage: false,
    });

    // Verify Poll ID label and value are present in the centered stacked badge
    const badge = page.getByTestId('share-poll-id');
    await expect(badge).toBeVisible();
    await expect(page.getByText('Poll ID', { exact: true })).toBeVisible();
    await expect(page.getByText(LONG_POLL_ID)).toBeVisible();

    const badgeBox = await badge.boundingBox();
    const pollIdLabel = await page.getByText('Poll ID', { exact: true }).boundingBox();
    const pollIdValue = await page.getByText(LONG_POLL_ID).boundingBox();

    expect(badgeBox).not.toBeNull();
    expect(pollIdLabel).not.toBeNull();
    expect(pollIdValue).not.toBeNull();

    if (badgeBox && pollIdLabel && pollIdValue) {
      const labelCenter = pollIdLabel.x + pollIdLabel.width / 2;
      const valueCenter = pollIdValue.x + pollIdValue.width / 2;
      const badgeCenter = badgeBox.x + badgeBox.width / 2;
      expect(Math.abs(labelCenter - badgeCenter)).toBeLessThanOrEqual(2);
      expect(Math.abs(valueCenter - badgeCenter)).toBeLessThanOrEqual(2);
      expect(pollIdValue.y).toBeGreaterThan(pollIdLabel.y);
    }
  });

  test('downloaded QR SVG contains centered, in-box Poll ID', async ({ page, context }) => {
    await page.goto(`/poll/?id=${encodeURIComponent(LONG_POLL_ID)}`);

    // Open share modal
    await page.getByRole('button', { name: 'Share' }).click();

    // Capture the download when clicking Download QR
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download QR' }).click();
    const download = await downloadPromise;

    const path = download.suggestedFilename();
    expect(path).toContain('poll-orbit');
    expect(path).toContain(LONG_POLL_ID);
    expect(path).toContain('.svg');

    // Read the downloaded SVG content
    const filePath = await download.path();
    const fs = require('fs');
    const svgContent = fs.readFileSync(filePath!, 'utf-8');

    console.log(`Downloaded SVG filename: ${path}`);
    console.log(`SVG content length: ${svgContent.length} chars`);

    // Verify the SVG is properly branded
    expect(svgContent).toContain('Poll Orbit');
    expect(svgContent).toContain('Scan to Vote');
    expect(svgContent).toContain('Vote Instantly');
    expect(svgContent).toContain('Poll ID');
    expect(svgContent).toContain(LONG_POLL_ID);

    // Verify text-anchor="middle" for centered text
    expect(svgContent).toContain('text-anchor="middle"');

    // Verify Poll ID value uses monospace font
    expect(svgContent).toContain('ui-monospace');

    // Verify badge box is present (dynamic width that stretches to fit poll ID)
    expect(svgContent).toMatch(/<rect[^>]*rx="26"/);
    expect(svgContent).toContain('fill="#f8fafc"');
    expect(svgContent).toContain('stroke="#e2e8f0"');

    // Verify the SVG viewBox is square 1080x1080
    expect(svgContent).toContain('viewBox="0 0 1080 1080"');

    // Verify no raw browser URL or filename text leaked into the SVG
    expect(svgContent).not.toContain('localhost');
    expect(svgContent).not.toContain('127.0.0.1');
    expect(svgContent).not.toContain('data:');

    // Verify the downloaded card uses a polished mixed-color border
    expect(svgContent).toContain('id="orbit-border"');
    expect(svgContent).toContain('stop-color="#2563eb"');
    expect(svgContent).toContain('stop-color="#7c3aed"');
    expect(svgContent).toContain('stop-color="#ec4899"');
    expect(svgContent).toContain('stop-color="#f59e0b"');
  });
});
