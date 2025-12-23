import { test, expect } from '@playwright/test';

test.describe('Debug Demo Page', () => {
  test('check demo page loading and family tree tab', async ({ page }) => {
    // Capture all console messages
    const consoleLogs: string[] = [];
    const consoleErrors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'log') {
        consoleLogs.push(msg.text());
      } else if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    // Navigate to demo page
    console.log('Navigating to demo page...');
    await page.goto('http://localhost:3000/demo/visual-enhancements');
    
    // Wait for page to load
    await page.waitForLoadState('networkidle', { timeout: 10000 });
    
    // Check if page loaded
    const heading = page.locator('h1:has-text("Visual Enhancements Demo")');
    const hasHeading = await heading.count() > 0;
    console.log(`Demo page heading found: ${hasHeading}`);
    
    if (hasHeading) {
      // Check for tabs
      const previewTab = page.locator('button:has-text("Hover Previews")');
      const treeTab = page.locator('button:has-text("Family Tree")');
      
      const hasPreviewTab = await previewTab.count() > 0;
      const hasTreeTab = await treeTab.count() > 0;
      
      console.log(`Hover Previews tab found: ${hasPreviewTab}`);
      console.log(`Family Tree tab found: ${hasTreeTab}`);
      
      if (hasTreeTab) {
        // Click family tree tab
        console.log('Clicking family tree tab...');
        await treeTab.click();
        await page.waitForTimeout(2000);
        
        // Check what content is visible
        const treeContainer = page.locator('div:has-text("Interactive Family Tree")');
        const hasTreeContainer = await treeContainer.count() > 0;
        console.log(`Tree container found: ${hasTreeContainer}`);
        
        // Look for the tree component div
        const treeDiv = page.locator('div[style*="height: 600px"], .h-full');
        const treeDivCount = await treeDiv.count();
        console.log(`Tree div elements found: ${treeDivCount}`);
        
        // Check for any SVG
        const allSvg = page.locator('svg');
        const svgCount = await allSvg.count();
        console.log(`Total SVG elements: ${svgCount}`);
        
        if (svgCount > 0) {
          const svgElements = await allSvg.all();
          for (let i = 0; i < Math.min(svgElements.length, 3); i++) {
            const svgClass = await svgElements[i].getAttribute('class');
            const svgStyle = await svgElements[i].getAttribute('style');
            console.log(`SVG ${i}: class="${svgClass}", style="${svgStyle}"`);
          }
        }
      }
    }
    
    // Print console logs and errors
    console.log('\\n=== Console Logs ===');
    consoleLogs.forEach(log => console.log(log));
    
    console.log('\\n=== Console Errors ===');
    consoleErrors.forEach(error => console.log(error));
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/demo-debug.png', fullPage: true });
  });
});