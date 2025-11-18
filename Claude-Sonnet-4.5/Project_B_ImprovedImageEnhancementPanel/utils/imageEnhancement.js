/**
 * Image enhancement utility
 * Applies various enhancements to improve image quality
 */

export async function enhanceImage(dataUrl, options = {}) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = img.width;
        canvas.height = img.height;
        
        // Draw original image
        ctx.drawImage(img, 0, 0);
        
        // Get image data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Apply enhancements
        applyBrightnessContrast(data, 1.1, 1.15);
        applySaturation(data, 1.2);
        applySharpen(imageData, canvas.width, canvas.height);
        
        // Put enhanced data back
        ctx.putImageData(imageData, 0, 0);
        
        // Convert to data URL
        const enhancedDataUrl = canvas.toDataURL('image/jpeg', 0.95);
        
        // Simulate processing delay for realistic UX
        setTimeout(() => {
          resolve(enhancedDataUrl);
        }, 1000);
      } catch (error) {
        reject(error);
      }
    };
    
    img.onerror = () => {
      reject(new Error('Failed to load image for enhancement'));
    };
    
    img.src = dataUrl;
  });
}

/**
 * Apply brightness and contrast adjustments
 */
function applyBrightnessContrast(data, brightness = 1.0, contrast = 1.0) {
  const factor = (259 * (contrast * 255 + 255)) / (255 * (259 - contrast * 255));
  
  for (let i = 0; i < data.length; i += 4) {
    // Apply brightness
    data[i] *= brightness;     // Red
    data[i + 1] *= brightness; // Green
    data[i + 2] *= brightness; // Blue
    
    // Apply contrast
    data[i] = factor * (data[i] - 128) + 128;
    data[i + 1] = factor * (data[i + 1] - 128) + 128;
    data[i + 2] = factor * (data[i + 2] - 128) + 128;
    
    // Clamp values
    data[i] = Math.max(0, Math.min(255, data[i]));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1]));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2]));
  }
}

/**
 * Apply saturation adjustment
 */
function applySaturation(data, saturation = 1.0) {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Calculate grayscale value
    const gray = 0.2989 * r + 0.5870 * g + 0.1140 * b;
    
    // Adjust saturation
    data[i] = Math.max(0, Math.min(255, gray + saturation * (r - gray)));
    data[i + 1] = Math.max(0, Math.min(255, gray + saturation * (g - gray)));
    data[i + 2] = Math.max(0, Math.min(255, gray + saturation * (b - gray)));
  }
}

/**
 * Apply sharpening filter (simplified)
 */
function applySharpen(imageData, width, height) {
  const data = imageData.data;
  const tempData = new Uint8ClampedArray(data);
  
  // Simple sharpening kernel
  const kernel = [
    [0, -1, 0],
    [-1, 5, -1],
    [0, -1, 0]
  ];
  
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const idx = ((y + ky) * width + (x + kx)) * 4 + c;
            sum += tempData[idx] * kernel[ky + 1][kx + 1];
          }
        }
        
        const idx = (y * width + x) * 4 + c;
        data[idx] = Math.max(0, Math.min(255, sum));
      }
    }
  }
}
