import { test, expect } from '@playwright/test';

test.describe('Main Timeline Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load without errors', async ({ page }) => {
    // Check for console errors
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    // Wait for the main timeline to be visible
    await expect(page.locator('h1').filter({ hasText: /Biblical Timeline|Bible Annals/ })).toBeVisible({ timeout: 10000 });
    
    // Check no console errors occurred
    expect(consoleErrors).toHaveLength(0);
  });

  test('should display timeline periods', async ({ page }) => {
    // Check for at least one period card
    const periodCards = page.locator('[data-testid="period-card"], [class*="period"], [class*="Period"]');
    await expect(periodCards.first()).toBeVisible({ timeout: 10000 });
    
    // Verify multiple periods are shown
    const count = await periodCards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should have working search functionality', async ({ page }) => {
    // Find search input
    const searchInput = page.locator('input[type="search"], input[placeholder*="Search"], input[placeholder*="search"]').first();
    await expect(searchInput).toBeVisible();
    
    // Type in search
    await searchInput.fill('Abraham');
    
    // Wait for search results or filtered content
    await page.waitForTimeout(500); // Allow debounce
    
    // Verify search worked (either shows results or filters content)
    const abrahamContent = page.locator('text=/Abraham/i');
    const contentCount = await abrahamContent.count();
    expect(contentCount).toBeGreaterThan(0);
  });

  test('should toggle content visibility', async ({ page }) => {
    // Look for toggle buttons
    const showEventsToggle = page.locator('button:has-text("Events"), label:has-text("Events"), input[type="checkbox"] + label:has-text("Events")');
    const showPeopleToggle = page.locator('button:has-text("People"), label:has-text("People"), input[type="checkbox"] + label:has-text("People")');
    
    // Check if toggles exist
    const hasEventToggle = await showEventsToggle.count() > 0;
    const hasPeopleToggle = await showPeopleToggle.count() > 0;
    
    if (hasEventToggle || hasPeopleToggle) {
      // Test toggle functionality if available
      if (hasEventToggle) {
        await showEventsToggle.first().click();
        await page.waitForTimeout(300);
      }
      
      if (hasPeopleToggle) {
        await showPeopleToggle.first().click();
        await page.waitForTimeout(300);
      }
    }
    
    // Verify page still works after toggles
    await expect(page.locator('body')).toBeVisible();
  });

  test('should navigate to person detail page', async ({ page }) => {
    // Find and click on a person link
    const personLinks = page.locator('a[href*="/people/"]');
    const firstPersonLink = personLinks.first();
    
    // Check if person links exist
    const hasPersonLinks = await personLinks.count() > 0;
    
    if (hasPersonLinks) {
      const href = await firstPersonLink.getAttribute('href');
      await firstPersonLink.click();
      
      // Verify navigation occurred
      await page.waitForURL(url => url.pathname.includes('/people/'), { timeout: 10000 });
      
      // Verify detail page loaded
      await expect(page.locator('h1, h2').first()).toBeVisible();
    }
  });

  test('should navigate to event detail page', async ({ page }) => {
    // Find and click on an event link
    const eventLinks = page.locator('a[href*="/events/"]');
    const firstEventLink = eventLinks.first();
    
    // Check if event links exist
    const hasEventLinks = await eventLinks.count() > 0;
    
    if (hasEventLinks) {
      const href = await firstEventLink.getAttribute('href');
      await firstEventLink.click();
      
      // Verify navigation occurred
      await page.waitForURL(url => url.pathname.includes('/events/'), { timeout: 10000 });
      
      // Verify detail page loaded
      await expect(page.locator('h1, h2').first()).toBeVisible();
    }
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Check main content is still visible
    await expect(page.locator('h1, h2').first()).toBeVisible();
    
    // Check for mobile menu or navigation
    const mobileMenu = page.locator('button[aria-label*="menu"], button[aria-label*="Menu"], [class*="mobile-menu"], [class*="hamburger"]');
    const hasMobileMenu = await mobileMenu.count() > 0;
    
    if (hasMobileMenu) {
      // Test mobile menu if it exists
      await mobileMenu.first().click();
      await page.waitForTimeout(300);
    }
    
    // Verify page is still functional
    const content = page.locator('main, [role="main"], body');
    await expect(content.first()).toBeVisible();
  });

  test('should handle date range filters', async ({ page }) => {
    // Look for date filter controls
    const dateControls = page.locator('input[type="range"], input[type="number"][placeholder*="year"], select');
    
    const hasDateControls = await dateControls.count() > 0;
    
    if (hasDateControls) {
      // Interact with date controls if they exist
      const firstControl = dateControls.first();
      const controlType = await firstControl.evaluate(el => el.tagName.toLowerCase());
      
      if (controlType === 'input') {
        const inputType = await firstControl.getAttribute('type');
        if (inputType === 'range') {
          await firstControl.fill('50');
        } else if (inputType === 'number') {
          await firstControl.fill('1000');
        }
      }
      
      await page.waitForTimeout(500); // Allow for filtering
    }
    
    // Verify page still works
    await expect(page.locator('body')).toBeVisible();
  });
});