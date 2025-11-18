const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

// Load test scenarios
const testScenariosPath = path.join(__dirname, '..', '..', 'test_scenarios.json');
const testScenarios = JSON.parse(fs.readFileSync(testScenariosPath, 'utf-8'));

// Create test assets directory
const testAssetsDir = path.join(__dirname, 'test_assets');
if (!fs.existsSync(testAssetsDir)) {
  fs.mkdirSync(testAssetsDir, { recursive: true });
}

// Helper function to create test image
function createTestImage(filename, sizeKb = 100, corrupted = false) {
  const filepath = path.join(testAssetsDir, filename);
  
  if (corrupted) {
    fs.writeFileSync(filepath, 'CORRUPTED_IMAGE_DATA_NOT_A_REAL_IMAGE');
  } else {
    // Create a small valid PNG image (1x1 red pixel)
    const pngData = Buffer.from([
      0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
      0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
      0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
      0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
      0xDE, 0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41,
      0x54, 0x08, 0xD7, 0x63, 0xF8, 0xCF, 0xC0, 0x00,
      0x00, 0x03, 0x01, 0x01, 0x00, 0x18, 0xDD, 0x8D,
      0xB4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E,
      0x44, 0xAE, 0x42, 0x60, 0x82
    ]);
    
    const targetSize = sizeKb * 1024;
    const padding = Buffer.alloc(Math.max(0, targetSize - pngData.length), 0);
    const finalData = Buffer.concat([pngData, padding]);
    
    fs.writeFileSync(filepath, finalData);
  }
  
  return filepath;
}

function createTestFile(filename, type, sizeKb = 10) {
  const filepath = path.join(testAssetsDir, filename);
  const content = 'Test file content\n'.repeat(Math.ceil(sizeKb * 1024 / 18));
  fs.writeFileSync(filepath, content.substring(0, sizeKb * 1024));
  return filepath;
}

test.describe('Project B - Enhanced Image Panel Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000/');
  });

  test('scenario_001: Normal Image Upload - JPG', async ({ page }) => {
    const imagePath = createTestImage('test_image.jpg', 500);
    
    // Check initial empty state
    await expect(page.locator('#emptyStateMessage')).toBeVisible();
    
    // Upload image
    await page.setInputFiles('#imageInput', imagePath);
    
    // Should show loading
    await expect(page.locator('text=Enhancing your image')).toBeVisible();
    
    // Wait for enhancement to complete
    await expect(page.locator('#originalImage')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('#emptyStateMessage')).not.toBeVisible();
    
    // Verify view mode buttons appear
    await expect(page.locator('[data-view-mode="A"]')).toBeVisible();
    await expect(page.locator('[data-view-mode="B"]')).toBeVisible();
    await expect(page.locator('[data-view-mode="A|B"]')).toBeVisible();
  });

  test('scenario_002: Normal Image Upload - PNG', async ({ page }) => {
    const imagePath = createTestImage('test_image.png', 800);
    
    await page.setInputFiles('#imageInput', imagePath);
    
    await expect(page.locator('text=Enhancing your image')).toBeVisible();
    await expect(page.locator('#originalImage')).toBeVisible({ timeout: 10000 });
  });

  test('scenario_003: View Mode Switching - A/B/A|B', async ({ page }) => {
    const imagePath = createTestImage('test_image.jpg', 500);
    
    await page.setInputFiles('#imageInput', imagePath);
    await expect(page.locator('#originalImage')).toBeVisible({ timeout: 10000 });
    
    // Initially on A
    await expect(page.locator('#originalImage')).toBeVisible();
    
    // Switch to B
    await page.click('[data-view-mode="B"]');
    await expect(page.locator('#enhancedImage')).toBeVisible();
    await expect(page.locator('#originalImage')).not.toBeVisible();
    
    // Switch to A|B
    await page.click('[data-view-mode="A|B"]');
    await expect(page.locator('#comparisonView')).toBeVisible();
    await expect(page.locator('#comparisonSlider')).toBeVisible();
    
    // Switch back to A
    await page.click('[data-view-mode="A"]');
    await expect(page.locator('#originalImage')).toBeVisible();
    await expect(page.locator('#comparisonView')).not.toBeVisible();
    
    // Verify active button highlighting
    const buttonA = page.locator('[data-view-mode="A"]');
    const bgColor = await buttonA.evaluate(el => window.getComputedStyle(el).backgroundColor);
    expect(bgColor).not.toBe('rgb(243, 244, 246)'); // Not gray-100
  });

  test('scenario_004: Invalid File Type - TXT', async ({ page }) => {
    const txtPath = createTestFile('test_document.txt', 'text/plain', 10);
    
    // Listen for alert
    page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('Please upload a valid image file');
      await dialog.accept();
    });
    
    await page.setInputFiles('#imageInput', txtPath);
    
    // Empty state should still be visible
    await expect(page.locator('#emptyStateMessage')).toBeVisible();
  });

  test('scenario_005: Invalid File Type - PDF', async ({ page }) => {
    const pdfPath = createTestFile('document.pdf', 'application/pdf', 200);
    
    page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('Please upload a valid image file');
      await dialog.accept();
    });
    
    await page.setInputFiles('#imageInput', pdfPath);
    await expect(page.locator('#emptyStateMessage')).toBeVisible();
  });

  test('scenario_006: Oversized File Upload', async ({ page }) => {
    const largePath = createTestImage('large_image.jpg', 15000);
    
    page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('File size must be less than 10MB');
      await dialog.accept();
    });
    
    await page.setInputFiles('#imageInput', largePath);
    await expect(page.locator('#emptyStateMessage')).toBeVisible();
  });

  test('scenario_007: Corrupted Image Upload', async ({ page }) => {
    const corruptedPath = createTestImage('corrupted.jpg', 100, true);
    
    await page.setInputFiles('#imageInput', corruptedPath);
    
    // Should show error message
    await expect(page.locator('#errorMessage')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('#errorMessage')).toContainText(/Failed to load image/);
    
    // Retry button should be visible
    await expect(page.locator('#retryButton')).toBeVisible();
  });

  test('scenario_008: Weak Network - Enhancement Delay', async ({ page }) => {
    const imagePath = createTestImage('test_image.jpg', 500);
    
    await page.setInputFiles('#imageInput', imagePath);
    
    // Loading indicator should be shown
    await expect(page.locator('text=Enhancing your image')).toBeVisible();
    
    // Measure loading duration
    const startTime = Date.now();
    await expect(page.locator('#originalImage')).toBeVisible({ timeout: 10000 });
    const duration = Date.now() - startTime;
    
    // Should take at least 1 second (simulated delay)
    expect(duration).toBeGreaterThan(900);
    
    // Progress indication should have been visible
    await expect(page.locator('[role="progressbar"]')).toHaveCount(0); // No longer visible after load
  });

  test('scenario_010: Empty State Guidance', async ({ page }) => {
    // Check empty state
    await expect(page.locator('#emptyStateMessage')).toBeVisible();
    await expect(page.locator('#emptyStateMessage')).toContainText(/Upload an image/);
    
    // Upload button should be visible and prominent
    await expect(page.locator('#uploadButton')).toBeVisible();
  });

  test('scenario_011: Keyboard Navigation - Upload Flow', async ({ page }) => {
    // Tab to upload button
    await page.keyboard.press('Tab');
    
    // Check if upload button is focused
    const focusedElement = await page.evaluate(() => document.activeElement.id);
    expect(focusedElement).toBe('uploadButton');
    
    // Verify focus indicator
    await expect(page.locator('#uploadButton')).toBeFocused();
  });

  test('scenario_012: Keyboard Navigation - View Switching', async ({ page }) => {
    const imagePath = createTestImage('test_image.jpg', 500);
    
    await page.setInputFiles('#imageInput', imagePath);
    await expect(page.locator('#originalImage')).toBeVisible({ timeout: 10000 });
    
    // Tab to view buttons
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Should be on button A
    let focusedElement = await page.evaluate(() => document.activeElement.getAttribute('data-view-mode'));
    expect(focusedElement).toBe('A');
    
    // Arrow right to B
    await page.keyboard.press('ArrowRight');
    focusedElement = await page.evaluate(() => document.activeElement.getAttribute('data-view-mode'));
    expect(focusedElement).toBe('B');
    
    // Verify view changed
    await expect(page.locator('#enhancedImage')).toBeVisible();
    
    // Arrow right to A|B
    await page.keyboard.press('ArrowRight');
    focusedElement = await page.evaluate(() => document.activeElement.getAttribute('data-view-mode'));
    expect(focusedElement).toBe('A|B');
    
    // Verify comparison view
    await expect(page.locator('#comparisonView')).toBeVisible();
  });

  test('scenario_013: Screen Reader Compatibility', async ({ page }) => {
    const imagePath = createTestImage('test_image.jpg', 500);
    
    // Check upload button has label
    const uploadLabel = await page.locator('#uploadButton').getAttribute('aria-label');
    expect(uploadLabel).toBeTruthy();
    
    await page.setInputFiles('#imageInput', imagePath);
    await expect(page.locator('#originalImage')).toBeVisible({ timeout: 10000 });
    
    // Check images have alt text
    const originalAlt = await page.locator('#originalImage').getAttribute('alt');
    expect(originalAlt).toBeTruthy();
    
    // Switch to B
    await page.click('[data-view-mode="B"]');
    const enhancedAlt = await page.locator('#enhancedImage').getAttribute('alt');
    expect(enhancedAlt).toBeTruthy();
    
    // Check view buttons have aria-labels
    const viewButtonA = await page.locator('[data-view-mode="A"]').getAttribute('aria-label');
    expect(viewButtonA).toBeTruthy();
    
    // Check comparison slider has aria attributes
    await page.click('[data-view-mode="A|B"]');
    const sliderRole = await page.locator('#comparisonSlider').getAttribute('role');
    expect(sliderRole).toBe('slider');
    
    const sliderLabel = await page.locator('#comparisonSlider').getAttribute('aria-label');
    expect(sliderLabel).toBeTruthy();
  });

  test('scenario_014: Responsive Layout - Mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    
    const imagePath = createTestImage('test_image.jpg', 500);
    await page.setInputFiles('#imageInput', imagePath);
    await expect(page.locator('#originalImage')).toBeVisible({ timeout: 10000 });
    
    // Check no horizontal scroll
    const hasHorizontalScroll = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(hasHorizontalScroll).toBe(false);
    
    // Check view buttons are visible and usable
    await expect(page.locator('[data-view-mode="A"]')).toBeVisible();
    await expect(page.locator('[data-view-mode="B"]')).toBeVisible();
    await expect(page.locator('[data-view-mode="A|B"]')).toBeVisible();
    
    // Check touch targets are adequate (at least 44x44)
    const buttonBox = await page.locator('[data-view-mode="B"]').boundingBox();
    expect(buttonBox.height).toBeGreaterThanOrEqual(40);
  });

  test('scenario_015: Responsive Layout - Desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    const imagePath = createTestImage('test_image.jpg', 500);
    await page.setInputFiles('#imageInput', imagePath);
    await expect(page.locator('#originalImage')).toBeVisible({ timeout: 10000 });
    
    // Check images display properly
    const imageVisible = await page.locator('#originalImage').isVisible();
    expect(imageVisible).toBe(true);
    
    // Check controls are easily accessible
    await expect(page.locator('[data-view-mode="A"]')).toBeVisible();
  });

});
