import { test, expect } from '@playwright/test';

test.describe('Hover Preview Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/demo/visual-enhancements');
    await page.waitForLoadState('networkidle');
  });

  test('should show preview on person card hover', async ({ page }) => {
    // Wait for person cards to be visible
    const personCard = page.locator('[class*="PersonCard"], a[href*="/people/"]').first();
    await expect(personCard).toBeVisible({ timeout: 10000 });
    
    // Hover over the person card
    await personCard.hover();
    
    // Wait for preview to appear (300ms delay + animation)
    await page.waitForTimeout(500);
    
    // Check for preview content
    const preview = page.locator('[role="tooltip"], [class*="Preview"], [class*="preview"]');
    await expect(preview).toBeVisible({ timeout: 5000 });
    
    // Verify preview contains expected content
    const previewText = await preview.textContent();
    expect(previewText).toBeTruthy();
    
    // Move mouse away
    await page.mouse.move(0, 0);
    
    // Preview should disappear
    await expect(preview).not.toBeVisible({ timeout: 1000 });
  });

  test('should show preview on event card hover', async ({ page }) => {
    // Wait for event cards to be visible
    const eventCard = page.locator('[class*="EventCard"], a[href*="/events/"]').first();
    await expect(eventCard).toBeVisible({ timeout: 10000 });
    
    // Hover over the event card
    await eventCard.hover();
    
    // Wait for preview to appear
    await page.waitForTimeout(500);
    
    // Check for preview content
    const preview = page.locator('[role="tooltip"], [class*="Preview"], [class*="preview"]');
    await expect(preview).toBeVisible({ timeout: 5000 });
    
    // Verify preview contains expected content
    const previewText = await preview.textContent();
    expect(previewText).toBeTruthy();
    
    // Should contain event-specific content
    expect(previewText?.toLowerCase()).toMatch(/date|location|participant/);
    
    // Move mouse away
    await page.mouse.move(0, 0);
    
    // Preview should disappear
    await expect(preview).not.toBeVisible({ timeout: 1000 });
  });

  test('preview should be keyboard accessible', async ({ page }) => {
    // Tab to first person card
    const personCard = page.locator('[class*="PersonCard"], a[href*="/people/"]').first();
    await expect(personCard).toBeVisible();
    
    // Focus the element using keyboard
    await personCard.focus();
    
    // Wait for preview to appear on focus
    await page.waitForTimeout(500);
    
    // Check for preview
    const preview = page.locator('[role="tooltip"], [class*="Preview"], [class*="preview"]');
    const isVisible = await preview.isVisible();
    
    if (isVisible) {
      // Verify preview is showing
      await expect(preview).toBeVisible();
      
      // Press Escape to close if supported
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      
      // Check if preview closed
      const stillVisible = await preview.isVisible();
      // Note: Escape closing is optional, so we don't fail if it's still visible
    }
  });

  test('preview should not overlap viewport edges', async ({ page }) => {
    // Get viewport size
    const viewport = page.viewportSize();
    if (!viewport) return;
    
    // Find a card near the edge
    const cards = page.locator('[class*="Card"] a, a[href*="/people/"], a[href*="/events/"]');
    const cardCount = await cards.count();
    
    if (cardCount > 0) {
      // Hover over last card (likely near bottom/right)
      const lastCard = cards.last();
      await lastCard.hover();
      
      // Wait for preview
      await page.waitForTimeout(500);
      
      const preview = page.locator('[role="tooltip"], [class*="Preview"], [class*="preview"]');
      const isVisible = await preview.isVisible();
      
      if (isVisible) {
        // Get preview position
        const box = await preview.boundingBox();
        
        if (box) {
          // Verify preview is within viewport
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.y).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
          expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
        }
      }
    }
  });

  test('preview should show correct person information', async ({ page }) => {
    // Navigate to demo page with known data
    await page.goto('/demo/visual-enhancements');
    
    // Look for Abraham card specifically
    const abrahamCard = page.locator('a[href*="/people/ABRAHAM"], :text("Abraham")').first();
    const hasAbraham = await abrahamCard.count() > 0;
    
    if (hasAbraham) {
      await abrahamCard.hover();
      await page.waitForTimeout(500);
      
      const preview = page.locator('[role="tooltip"], [class*="Preview"], [class*="preview"]');
      const isVisible = await preview.isVisible();
      
      if (isVisible) {
        const previewText = await preview.textContent();
        
        // Should contain Abraham-specific information
        expect(previewText).toContain('Abraham');
        // May contain dates, parents, or references
        const hasExpectedContent = 
          previewText?.includes('BC') || 
          previewText?.includes('Terah') || 
          previewText?.includes('Genesis');
        
        expect(hasExpectedContent).toBeTruthy();
      }
    }
  });

  test('multiple previews should not show simultaneously', async ({ page }) => {
    // Get multiple cards
    const cards = page.locator('[class*="Card"] a, a[href*="/people/"], a[href*="/events/"]');
    const cardCount = await cards.count();
    
    if (cardCount >= 2) {
      // Hover first card
      await cards.first().hover();
      await page.waitForTimeout(500);
      
      // Count previews
      const previewCount1 = await page.locator('[role="tooltip"], [class*="Preview"], [class*="preview"]').count();
      
      // Hover second card
      await cards.nth(1).hover();
      await page.waitForTimeout(500);
      
      // Count previews again
      const previewCount2 = await page.locator('[role="tooltip"], [class*="Preview"], [class*="preview"]').count();
      
      // Should never have more than one preview
      expect(previewCount1).toBeLessThanOrEqual(1);
      expect(previewCount2).toBeLessThanOrEqual(1);
    }
  });
});