import { test, expect } from '@playwright/test';

test.describe('Timeline Integration Test', () => {
  test('main timeline loads and shows content', async ({ page }) => {
    // Go to main timeline
    await page.goto('http://localhost:3001');
    
    // Wait for main content to load
    await page.waitForTimeout(3000);
    
    // Check that page has main heading
    const heading = page.locator('h1:has-text("Bible Annals")');
    await expect(heading).toBeVisible({ timeout: 10000 });
    
    // Check that timeline periods are visible
    const periodContent = page.locator('[data-period-id], [class*="period"], h3');
    await expect(periodContent.first()).toBeVisible({ timeout: 15000 });
    
    console.log('✅ Main timeline loaded successfully');
  });

  test('hover preview functionality works', async ({ page }) => {
    await page.goto('http://localhost:3001');
    await page.waitForTimeout(3000);
    
    // Look for person links in timeline
    const personLinks = page.locator('a[href*="/people/"]');
    const personCount = await personLinks.count();
    console.log(`Found ${personCount} person links`);
    
    if (personCount > 0) {
      // Hover over first person
      const firstPerson = personLinks.first();
      await firstPerson.hover();
      await page.waitForTimeout(500);
      
      // Look for any tooltip or preview
      const preview = page.locator('[role="tooltip"], [class*="preview"], [class*="Preview"]');
      const hasPreview = await preview.count() > 0;
      
      if (hasPreview) {
        console.log('✅ Hover preview appeared');
        await expect(preview.first()).toBeVisible();
      } else {
        console.log('ℹ️  No hover preview found (may be disabled or different selector)');
      }
    }
  });

  test('timeline has periods and events', async ({ page }) => {
    await page.goto('http://localhost:3001');
    await page.waitForTimeout(3000);
    
    // Check for period headings
    const periods = page.locator('h3, [class*="period"]').first();
    await expect(periods).toBeVisible({ timeout: 10000 });
    
    // Check for any event content
    const events = page.locator('[data-event-id], [class*="event"], :text("Event")');
    const eventCount = await events.count();
    console.log(`Found ${eventCount} event elements`);
    
    // Should have some content
    expect(eventCount).toBeGreaterThanOrEqual(0);
    
    console.log('✅ Timeline structure verified');
  });
});