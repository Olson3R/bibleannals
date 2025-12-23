import { test, expect } from '@playwright/test';

test.describe('Debug Family Tree', () => {
  test('check family tree data and rendering', async ({ page }) => {
    // Capture console logs
    const consoleLogs: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'log') {
        consoleLogs.push(msg.text());
      }
    });
    
    // Navigate to demo page
    await page.goto('http://localhost:3001/demo/visual-enhancements');
    await page.waitForTimeout(2000);
    
    // Click on family tree tab
    const familyTreeTab = page.locator('button:has-text("Family Tree")');
    await familyTreeTab.click();
    await page.waitForTimeout(1000);
    
    // Print console logs
    console.log('Console logs from page:');
    consoleLogs.forEach(log => console.log(log));
    
    // Check SVG element
    const svg = page.locator('svg.w-full.h-full');
    const svgCount = await svg.count();
    console.log(`Found ${svgCount} SVG elements with class w-full h-full`);
    
    // Check for any rect elements (nodes)
    const rects = page.locator('svg rect');
    const rectCount = await rects.count();
    console.log(`Found ${rectCount} rect elements (nodes)`);
    
    // Check for any text elements
    const texts = page.locator('svg text');
    const textCount = await texts.count();
    console.log(`Found ${textCount} text elements`);
    
    // Check for g elements (groups)
    const groups = page.locator('svg g');
    const groupCount = await groups.count();
    console.log(`Found ${groupCount} g elements`);
    
    // Get the transform attribute of the main g element
    const mainGroup = page.locator('svg > g').first();
    const hasMainGroup = await mainGroup.count() > 0;
    if (hasMainGroup) {
      const transform = await mainGroup.getAttribute('transform');
      console.log(`Main group transform: ${transform}`);
    }
    
    // Check if there are any visible nodes
    if (rectCount > 0) {
      const firstRect = rects.first();
      const box = await firstRect.boundingBox();
      console.log('First rect bounding box:', box);
    }
    
    // Take a screenshot for visual inspection
    await page.screenshot({ path: 'test-results/family-tree-debug.png', fullPage: true });
    console.log('Screenshot saved to test-results/family-tree-debug.png');
  });
});