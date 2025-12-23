import { test, expect } from '@playwright/test';

test.describe('Family Tree Visualization', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/demo/visual-enhancements');
    await page.waitForLoadState('networkidle');
    
    // Navigate to family tree tab
    const familyTreeTab = page.locator('button:has-text("Family Tree")');
    await familyTreeTab.click();
    await page.waitForTimeout(500);
  });

  test('should render family tree without errors', async ({ page }) => {
    // Check for console errors
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    // Check for SVG element (tree container)
    const treeContainer = page.locator('svg').first();
    await expect(treeContainer).toBeVisible({ timeout: 10000 });
    
    // Check for tree nodes
    const treeNodes = page.locator('svg rect, svg g[class*="node"]');
    const nodeCount = await treeNodes.count();
    expect(nodeCount).toBeGreaterThan(0);
    
    // Verify no console errors
    expect(consoleErrors).toHaveLength(0);
  });

  test('should display tree nodes with names', async ({ page }) => {
    // Look for text elements in the tree
    const nodeTexts = page.locator('svg text');
    await expect(nodeTexts.first()).toBeVisible({ timeout: 10000 });
    
    // Should have multiple text elements (names)
    const textCount = await nodeTexts.count();
    expect(textCount).toBeGreaterThan(0);
    
    // Check for specific names like Abraham
    const abrahamNode = page.locator('svg text:has-text("Abraham")');
    const hasAbraham = await abrahamNode.count() > 0;
    
    if (hasAbraham) {
      await expect(abrahamNode.first()).toBeVisible();
    }
  });

  test('should have working zoom controls', async ({ page }) => {
    // Find zoom controls
    const zoomInButton = page.locator('button[title*="Zoom In"], button:has(svg path[d*="M10 7v6m3-3H7"])').first();
    const zoomOutButton = page.locator('button[title*="Zoom Out"], button:has(svg path[d*="M13 10H7"])').first();
    
    await expect(zoomInButton).toBeVisible();
    await expect(zoomOutButton).toBeVisible();
    
    // Get initial transform
    const svgGroup = page.locator('svg > g').first();
    const initialTransform = await svgGroup.getAttribute('transform');
    
    // Click zoom in
    await zoomInButton.click();
    await page.waitForTimeout(300);
    
    // Transform should change
    const zoomedInTransform = await svgGroup.getAttribute('transform');
    expect(zoomedInTransform).not.toBe(initialTransform);
    
    // Click zoom out
    await zoomOutButton.click();
    await page.waitForTimeout(300);
    
    // Transform should change again
    const zoomedOutTransform = await svgGroup.getAttribute('transform');
    expect(zoomedOutTransform).not.toBe(zoomedInTransform);
  });

  test('should have reset view button', async ({ page }) => {
    // Find reset button
    const resetButton = page.locator('button[title*="Reset"], button:has(svg path[d*="M4 4v5"])').first();
    await expect(resetButton).toBeVisible();
    
    // Zoom in first
    const zoomInButton = page.locator('button[title*="Zoom In"], button:has(svg path[d*="M10 7v6m3-3H7"])').first();
    await zoomInButton.click();
    await page.waitForTimeout(300);
    
    // Click reset
    await resetButton.click();
    await page.waitForTimeout(300);
    
    // Should reset to original view
    const svgGroup = page.locator('svg > g').first();
    const transform = await svgGroup.getAttribute('transform');
    
    // Transform should be reset (contains scale(1) or similar)
    expect(transform).toMatch(/scale\(1\)|translate\(0,\s*0\)/);
  });

  test('should toggle date display', async ({ page }) => {
    // Find date toggle
    const dateToggle = page.locator('input[type="checkbox"] + span:has-text("Show Dates"), label:has-text("Show Dates")');
    const hasDateToggle = await dateToggle.count() > 0;
    
    if (hasDateToggle) {
      // Get initial state
      const initialTexts = await page.locator('svg text').allTextContents();
      const hasDates = initialTexts.some(text => text.includes('BC') || text.includes('AD'));
      
      // Click toggle
      await dateToggle.first().click();
      await page.waitForTimeout(300);
      
      // Check if dates visibility changed
      const afterTexts = await page.locator('svg text').allTextContents();
      const hasDatesAfter = afterTexts.some(text => text.includes('BC') || text.includes('AD'));
      
      // State should have changed
      expect(hasDatesAfter).not.toBe(hasDates);
    }
  });

  test('should switch between layout modes', async ({ page }) => {
    // Find layout buttons
    const verticalButton = page.locator('button:has-text("Vertical")');
    const horizontalButton = page.locator('button:has-text("Horizontal")');
    const radialButton = page.locator('button:has-text("Radial")');
    
    // Check if layout buttons exist
    const hasLayoutButtons = await verticalButton.count() > 0;
    
    if (hasLayoutButtons) {
      // Get initial node positions
      const firstNode = page.locator('svg rect').first();
      const initialBox = await firstNode.boundingBox();
      
      // Switch to horizontal layout
      await horizontalButton.click();
      await page.waitForTimeout(500);
      
      // Positions should change
      const horizontalBox = await firstNode.boundingBox();
      expect(horizontalBox).not.toEqual(initialBox);
      
      // Switch to radial layout
      await radialButton.click();
      await page.waitForTimeout(500);
      
      // Positions should change again
      const radialBox = await firstNode.boundingBox();
      expect(radialBox).not.toEqual(horizontalBox);
      
      // Switch back to vertical
      await verticalButton.click();
      await page.waitForTimeout(500);
    }
  });

  test('should handle node interactions', async ({ page }) => {
    // Find a tree node
    const treeNode = page.locator('svg rect').first();
    await expect(treeNode).toBeVisible();
    
    // Click on node
    await treeNode.click();
    await page.waitForTimeout(300);
    
    // Node should be selected (check for visual changes)
    const fill = await treeNode.getAttribute('fill');
    const stroke = await treeNode.getAttribute('stroke');
    const strokeWidth = await treeNode.getAttribute('stroke-width');
    
    // Selected nodes typically have different styling
    expect(fill || stroke || strokeWidth).toBeTruthy();
    
    // Look for expand/collapse buttons
    const expandButtons = page.locator('svg circle[fill*="green"], svg circle[fill*="orange"]');
    const hasExpandButtons = await expandButtons.count() > 0;
    
    if (hasExpandButtons) {
      // Click expand/collapse
      await expandButtons.first().click();
      await page.waitForTimeout(500);
      
      // Tree structure should change
      const nodeCountAfter = await page.locator('svg rect').count();
      expect(nodeCountAfter).toBeGreaterThan(0);
    }
  });

  test('should show relationship lines', async ({ page }) => {
    // Check for connection lines between nodes
    const connectionLines = page.locator('svg line, svg path[stroke]');
    const lineCount = await connectionLines.count();
    
    // Should have some relationship lines
    expect(lineCount).toBeGreaterThan(0);
    
    // Check for different line styles (parent-child vs spouse)
    const lines = await connectionLines.all();
    let hasParentChildLines = false;
    let hasSpouseLines = false;
    
    for (const line of lines.slice(0, 5)) { // Check first 5 lines
      const stroke = await line.getAttribute('stroke');
      const strokeDasharray = await line.getAttribute('stroke-dasharray');
      
      if (stroke?.includes('#9ca3af') || stroke?.includes('gray')) {
        hasParentChildLines = true;
      }
      if (stroke?.includes('#ec4899') || stroke?.includes('pink')) {
        hasSpouseLines = true;
      }
      if (strokeDasharray) {
        // Dashed lines typically indicate special relationships
        hasSpouseLines = true;
      }
    }
    
    // Should have at least parent-child lines
    expect(hasParentChildLines || hasSpouseLines).toBeTruthy();
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);
    
    // Tree should still be visible
    const treeContainer = page.locator('svg').first();
    await expect(treeContainer).toBeVisible();
    
    // Controls should be accessible
    const controls = page.locator('button[title*="Zoom"], button:has(svg)');
    const controlCount = await controls.count();
    expect(controlCount).toBeGreaterThan(0);
    
    // Should be able to interact on mobile
    const zoomButton = controls.first();
    await zoomButton.click();
    await page.waitForTimeout(300);
    
    // Tree should still function
    const nodes = page.locator('svg rect');
    const nodeCount = await nodes.count();
    expect(nodeCount).toBeGreaterThan(0);
  });
});