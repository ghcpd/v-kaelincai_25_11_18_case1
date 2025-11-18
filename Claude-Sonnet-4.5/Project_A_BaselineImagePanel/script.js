// Constants
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

// DOM Elements
const imageInput = document.getElementById('imageInput');
const uploadLabel = document.querySelector('.upload-label');
const errorMessage = document.getElementById('errorMessage');
const emptyState = document.getElementById('emptyState');
const imageDisplay = document.getElementById('imageDisplay');
const displayedImage = document.getElementById('displayedImage');

// Event Listeners
imageInput.addEventListener('change', handleImageUpload);

// Allow Enter key on upload label
uploadLabel.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        imageInput.click();
    }
});

/**
 * Handle image upload
 */
function handleImageUpload(event) {
    const file = event.target.files[0];
    
    // Clear previous error
    clearError();
    
    if (!file) {
        return;
    }
    
    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
        showError('Please upload a valid image file (JPG, PNG, GIF, WEBP)');
        return;
    }
    
    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
        showError('File size must be less than 10MB');
        return;
    }
    
    // Read and display the image
    const reader = new FileReader();
    
    reader.onload = function(e) {
        // Test if image can be loaded
        const img = new Image();
        
        img.onload = function() {
            displayedImage.src = e.target.result;
            emptyState.style.display = 'none';
            imageDisplay.style.display = 'block';
        };
        
        img.onerror = function() {
            showError('Failed to load image. The file may be corrupted.');
        };
        
        img.src = e.target.result;
    };
    
    reader.onerror = function() {
        showError('Failed to read file. Please try again.');
    };
    
    reader.readAsDataURL(file);
}

/**
 * Show error message
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    imageDisplay.style.display = 'none';
    
    // Reset file input
    imageInput.value = '';
}

/**
 * Clear error message
 */
function clearError() {
    errorMessage.textContent = '';
    errorMessage.classList.remove('show');
}

// Global error handlers for corrupted images
displayedImage.addEventListener('error', function() {
    showError('Failed to load image. The file may be corrupted.');
});
