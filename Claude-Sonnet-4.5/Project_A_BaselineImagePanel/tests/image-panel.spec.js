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
    // Create a corrupted image file
    fs.writeFileSync(filepath, 'CORRUPTED_IMAGE_DATA_NOT_A_REAL_IMAGE');
  } else {
    // Create a small valid PNG image (1x1 red pixel)
    const pngData = Buffer.from([
      0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
      0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, // IHDR chunk
      0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
      0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
      0xDE, 0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41,
      0x54, 0x08, 0xD7, 0x63, 0xF8, 0xCF, 0xC0, 0x00,
      0x00, 0x03, 0x01, 0x01, 0x00, 0x18, 0xDD, 0x8D,
      0xB4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E,
      0x44, 0xAE, 0x42, 0x60, 0x82
    ]);
    
    // Pad to desired size
    const targetSize = sizeKb * 1024;
    const padding = Buffer.alloc(Math.max(0, targetSize - pngData.length), 0);
    const finalData = Buffer.concat([pngData, padding]);
    
    fs.writeFileSync(filepath, finalData);
  }
  
  return filepath;
}

// Helper function to create test file (non-image)
function createTestFile(filename, type, sizeKb = 10) {
  const filepath = path.join(testAssetsDir, filename);
  const content = 'Test file content\n'.repeat(Math.ceil(sizeKb * 1024 / 18));
  fs.writeFileSync(filepath, content.substring(0, sizeKb * 1024));
  return filepath;
}

test.describe('Project A - Baseline Image Panel Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('scenario_001: Normal Image Upload - JPG', async ({ page }) => {
    const scenario = testScenarios.scenarios.find(s => s.id === 'scenario_001');
    
    // Create test image
    const imagePath = createTestImage('test_image.jpg', 500);
    
    // Check initial empty state
    await expect(page.locator('#emptyState')).toBeVisible();
    await expect(page.locator('#imageDisplay')).not.toBeVisible();
    
    // Upload image
    await page.setInputFiles('#imageInput', imagePath);
    
    // Wait for image to display
    await expect(page.locator('#imageDisplay')).toBeVisible();
    await expect(page.locator('#displayedImage')).toBeVisible();
    await expect(page.locator('#emptyState')).not.toBeVisible();
    await expect(page.locator('#errorMessage')).not.toHaveClass(/show/);
    
    // Verify image loaded
    const imgSrc = await page.locator('#displayedImage').getAttribute('src');
    expect(imgSrc).toBeTruthy();
    expect(imgSrc).toContain('data:');
  });

  test('scenario_002: Normal Image Upload - PNG', async ({ page }) => {
    const imagePath = createTestImage('test_image.png', 800);
    
    await expect(page.locator('#emptyState')).toBeVisible();
    
    await page.setInputFiles('#imageInput', imagePath);
    
    await expect(page.locator('#imageDisplay')).toBeVisible();
    await expect(page.locator('#displayedImage')).toBeVisible();
    
    const imgSrc = await page.locator('#displayedImage').getAttribute('src');
    expect(imgSrc).toBeTruthy();
  });

  test('scenario_004: Invalid File Type - TXT', async ({ page }) => {
    const txtPath = createTestFile('test_document.txt', 'text/plain', 10);
    
    await page.setInputFiles('#imageInput', txtPath);
    
    // Should show error message
    await expect(page.locator('#errorMessage')).toHaveClass(/show/);
    await expect(page.locator('#errorMessage')).toContainText('Please upload a valid image file');
    await expect(page.locator('#imageDisplay')).not.toBeVisible();
  });

  test('scenario_005: Invalid File Type - PDF', async ({ page }) => {
    const pdfPath = createTestFile('document.pdf', 'application/pdf', 200);
    
    await page.setInputFiles('#imageInput', pdfPath);
    
    await expect(page.locator('#errorMessage')).toHaveClass(/show/);
    await expect(page.locator('#errorMessage')).toContainText('Please upload a valid image file');
    await expect(page.locator('#imageDisplay')).not.toBeVisible();
  });

  test('scenario_006: Oversized File Upload', async ({ page }) => {
    // Create 15MB file
    const largePath = createTestImage('large_image.jpg', 15000);
    
    await page.setInputFiles('#imageInput', largePath);
    
    await expect(page.locator('#errorMessage')).toHaveClass(/show/);
    await expect(page.locator('#errorMessage')).toContainText('File size must be less than 10MB');
    await expect(page.locator('#imageDisplay')).not.toBeVisible();
  });

  test('scenario_007: Corrupted Image Upload', async ({ page }) => {
    const corruptedPath = createTestImage('corrupted.jpg', 100, true);
    
    await page.setInputFiles('#imageInput', corruptedPath);
    
    // Wait for error to appear
    await expect(page.locator('#errorMessage')).toHaveClass(/show/, { timeout: 5000 });
    await expect(page.locator('#errorMessage')).toContainText(/Failed to load image/);
  });

  test('scenario_010: Empty State Guidance', async ({ page }) => {
    // Check empty state is visible
    await expect(page.locator('#emptyState')).toBeVisible();
    await expect(page.locator('#emptyState')).toContainText(/No image uploaded/);
    
    // Upload button should be visible
    await expect(page.locator('.upload-label')).toBeVisible();
  });

  test('scenario_011: Keyboard Navigation - Upload Flow', async ({ page }) => {
    // Tab to upload button
    await page.keyboard.press('Tab');
    
    // Check focus on upload label
    const focusedElement = await page.evaluate(() => document.activeElement.className);
    expect(focusedElement).toContain('upload-label');
    
    // Verify focus indicator visible
    const outline = await page.locator('.upload-label').evaluate(el => 
      window.getComputedStyle(el).outline
    );
    
    // Upload button should be focusable
    await expect(page.locator('.upload-label')).toBeFocused();
  });

  test('scenario_013: Screen Reader Compatibility', async ({ page }) => {
    const imagePath = createTestImage('test_image.jpg', 500);
    
    // Check upload button has label
    const uploadLabelText = await page.locator('.upload-label').getAttribute('aria-label');
    expect(uploadLabelText).toBeTruthy();
    
    // Check input has label
    const inputLabel = await page.locator('#imageInput').getAttribute('aria-label');
    expect(inputLabel).toBeTruthy();
    
    // Upload image
    await page.setInputFiles('#imageInput', imagePath);
    await expect(page.locator('#imageDisplay')).toBeVisible();
    
    // Check image has alt text
    const altText = await page.locator('#displayedImage').getAttribute('alt');
    expect(altText).toBeTruthy();
    
    // Check error message has aria-live
    const ariaLive = await page.locator('#errorMessage').getAttribute('aria-live');
    expect(ariaLive).toBe('polite');
  });

  test('scenario_014: Responsive Layout - Mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    
    const imagePath = createTestImage('test_image.jpg', 500);
    await page.setInputFiles('#imageInput', imagePath);
    
    await expect(page.locator('#imageDisplay')).toBeVisible();
    
    // Check no horizontal scroll
    const hasHorizontalScroll = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(hasHorizontalScroll).toBe(false);
    
    // Check image fits viewport
    const imageWidth = await page.locator('#displayedImage').boundingBox();
    expect(imageWidth.width).toBeLessThanOrEqual(375);
  });

  test('scenario_015: Responsive Layout - Desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    const imagePath = createTestImage('test_image.jpg', 500);
    await page.setInputFiles('#imageInput', imagePath);
    
    await expect(page.locator('#imageDisplay')).toBeVisible();
    
    // Check image is displayed
    const imageVisible = await page.locator('#displayedImage').isVisible();
    expect(imageVisible).toBe(true);
    
    // Check container has reasonable max-width
    const containerWidth = await page.locator('.container').boundingBox();
    expect(containerWidth.width).toBeLessThanOrEqual(1250);
  });

});
