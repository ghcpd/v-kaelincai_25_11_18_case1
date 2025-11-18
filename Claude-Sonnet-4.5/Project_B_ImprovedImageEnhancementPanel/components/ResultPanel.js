import { useState, useRef, useEffect } from 'react';
import ComparisonView from './ComparisonView';

export default function ResultPanel({ 
  originalImage, 
  enhancedImage, 
  viewMode, 
  isLoading, 
  error,
  onRetry 
}) {
  
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-12 flex flex-col items-center justify-center min-h-[500px]">
        <div className="relative">
          <svg 
            className="animate-spin h-16 w-16 text-primary-600" 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24"
            role="status"
            aria-label="Loading"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <p className="mt-6 text-lg text-gray-700 font-medium" aria-live="polite">
          Enhancing your image...
        </p>
        <p className="mt-2 text-sm text-gray-500">
          This may take a few moments
        </p>
      </div>
    );
  }

  if (error && !originalImage) {
    return (
      <div className="bg-white rounded-lg shadow-md p-12 flex flex-col items-center justify-center min-h-[500px]">
        <div className="text-center">
          <svg className="mx-auto h-16 w-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">Enhancement Failed</h3>
          <p className="mt-2 text-sm text-gray-500">{error}</p>
          <button
            onClick={onRetry}
            className="mt-6 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            id="retryButton"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!originalImage && !enhancedImage) {
    return (
      <div className="bg-white rounded-lg shadow-md p-12 flex flex-col items-center justify-center min-h-[500px]">
        <svg className="h-24 w-24 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <h3 className="mt-6 text-xl font-medium text-gray-700">
          No Image Uploaded
        </h3>
        <p className="mt-2 text-gray-500 text-center max-w-md" id="emptyStateMessage">
          Upload an image to see enhancement with before/after comparison
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {viewMode === 'A' && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">
            Original Image (A)
          </h3>
          <div className="relative rounded-lg overflow-hidden bg-gray-100">
            <img 
              src={originalImage} 
              alt="Original image before enhancement" 
              className="w-full h-auto max-h-[600px] object-contain mx-auto"
              id="originalImage"
            />
          </div>
        </div>
      )}

      {viewMode === 'B' && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">
            Enhanced Image (B)
          </h3>
          <div className="relative rounded-lg overflow-hidden bg-gray-100">
            <img 
              src={enhancedImage} 
              alt="Enhanced image after processing" 
              className="w-full h-auto max-h-[600px] object-contain mx-auto"
              id="enhancedImage"
            />
          </div>
        </div>
      )}

      {viewMode === 'A|B' && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">
            Side-by-Side Comparison (A|B)
          </h3>
          <ComparisonView 
            originalImage={originalImage}
            enhancedImage={enhancedImage}
          />
        </div>
      )}
    </div>
  );
}
