import { test, expect } from '@playwright/test';

test.describe('Critical Rendering Tests', () => {
  test('main timeline renders without JavaScript errors', async ({ page }) => {
    const errors: string[] = [];
    
    // Capture console errors
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    // Navigate to main page
    await page.goto('/');
    
    // Wait for main content to load
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    // Check that page has content
    const body = await page.textContent('body');
    expect(body).toBeTruthy();
    expect(body!.length).toBeGreaterThan(100);
    
    // No JavaScript errors should occur
    expect(errors).toHaveLength(0);
  });
  
  test('demo page renders without JavaScript errors', async ({ page }) => {
    const errors: string[] = [];
    
    // Capture console errors
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    // Navigate to demo page
    await page.goto('/demo/visual-enhancements');
    
    // Wait for content to load
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    // Check that page has content
    const heading = page.locator('h1');
    await expect(heading).toBeVisible();
    
    // No JavaScript errors should occur
    expect(errors).toHaveLength(0);
  });
  
  test('person detail page renders without errors', async ({ page }) => {
    const errors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    // Navigate to a known person page
    await page.goto('/people/ABRAHAM');
    
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    // Should have person name
    const heading = page.locator('h1, h2').first();
    await expect(heading).toBeVisible();
    
    // No errors
    expect(errors).toHaveLength(0);
  });
  
  test('event detail page renders without errors', async ({ page }) => {
    const errors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    // Navigate to a known event page
    await page.goto('/events/CREATION_OF_WORLD');
    
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    // Should have event content
    const heading = page.locator('h1, h2').first();
    await expect(heading).toBeVisible();
    
    // No errors
    expect(errors).toHaveLength(0);
  });
  
  test('hover previews work without errors', async ({ page }) => {
    const errors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    await page.goto('/demo/visual-enhancements');
    await page.waitForLoadState('networkidle');
    
    // Find a person card
    const personCard = page.locator('a[href*="/people/"]').first();
    const hasPersonCard = await personCard.count() > 0;
    
    if (hasPersonCard) {
      // Hover to trigger preview
      await personCard.hover();
      await page.waitForTimeout(500);
      
      // Move away
      await page.mouse.move(0, 0);
      await page.waitForTimeout(300);
    }
    
    // No errors should occur
    expect(errors).toHaveLength(0);
  });
  
  test('family tree initializes without errors', async ({ page }) => {
    const errors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    await page.goto('/demo/visual-enhancements');
    await page.waitForLoadState('networkidle');
    
    // Click family tree tab
    const familyTreeTab = page.locator('button:has-text("Family Tree")');
    const hasTab = await familyTreeTab.count() > 0;
    
    if (hasTab) {
      await familyTreeTab.click();
      await page.waitForTimeout(1000);
      
      // Check SVG exists (tree container - the large one for the tree)
      const svg = page.locator('svg.w-full.h-full, svg').last();
      await expect(svg).toBeVisible();
    }
    
    // No errors should occur
    expect(errors).toHaveLength(0);
  });
  
  test('responsive design works on mobile', async ({ page }) => {
    const errors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Main content should be visible
    const content = page.locator('main, [role="main"], body');
    await expect(content.first()).toBeVisible();
    
    // No errors on mobile
    expect(errors).toHaveLength(0);
  });
});