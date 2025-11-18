'use client'

import { useState, useRef } from 'react'
import ImageComparison, { type ViewMode } from './components/ImageComparison'
import { enhanceImage } from './utils/imageEnhancement'

type ProcessingState = 'idle' | 'uploading' | 'processing' | 'success' | 'error'

export default function Home() {
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null)
  const [enhancedImageUrl, setEnhancedImageUrl] = useState<string | null>(null)
  const [processingState, setProcessingState] = useState<ProcessingState>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('A|B')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    // Check file type
    if (!file.type.startsWith('image/')) {
      return { valid: false, error: 'Please upload an image file (JPG, PNG, etc.)' }
    }

    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return { valid: false, error: 'File size exceeds 10MB limit' }
    }

    return { valid: true }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Reset state
    setErrorMessage(null)
    setEnhancedImageUrl(null)

    // Validate file
    const validation = validateFile(file)
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Invalid file')
      setProcessingState('error')
      return
    }

    setProcessingState('uploading')

    try {
      // Read file as data URL
      const reader = new FileReader()
      reader.onload = async (e) => {
        const dataUrl = e.target?.result as string
        setOriginalImageUrl(dataUrl)
        setProcessingState('processing')

        try {
          // Enhance image
          const enhanced = await enhanceImage(dataUrl, {
            brightness: 1.1,
            contrast: 1.05,
            saturation: 1.1,
            sharpen: true,
            denoise: true,
          })

          setEnhancedImageUrl(enhanced)
          setProcessingState('success')
          setViewMode('A|B') // Default to split view
        } catch (error: any) {
          setErrorMessage(error.message || 'Failed to enhance image')
          setProcessingState('error')
        }
      }

      reader.onerror = () => {
        setErrorMessage('Failed to read file')
        setProcessingState('error')
      }

      reader.readAsDataURL(file)
    } catch (error: any) {
      setErrorMessage(error.message || 'Upload failed')
      setProcessingState('error')
    }
  }

  const handleRetry = () => {
    setErrorMessage(null)
    setProcessingState('idle')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleRetryEnhancement = async () => {
    if (!originalImageUrl) return

    setErrorMessage(null)
    setProcessingState('processing')

    try {
      const enhanced = await enhanceImage(originalImageUrl, {
        brightness: 1.1,
        contrast: 1.05,
        saturation: 1.1,
        sharpen: true,
        denoise: true,
      })

      setEnhancedImageUrl(enhanced)
      setProcessingState('success')
    } catch (error: any) {
      setErrorMessage(error.message || 'Failed to enhance image')
      setProcessingState('error')
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Image Enhancement Panel
          </h1>
          <p className="text-gray-600">
            Upload an image to see it enhanced with brightness, contrast, and sharpness adjustments
          </p>
        </header>

        {/* Upload Panel */}
        <section
          className="bg-white rounded-lg shadow-md p-6 mb-6"
          aria-label="Upload panel"
        >
          <h2 className="text-xl font-semibold mb-4">Upload Image</h2>
          
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <label
              htmlFor="file-input"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors focus-visible-ring inline-block"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  fileInputRef.current?.click()
                }
              }}
              aria-label="Upload image file"
            >
              Choose File
            </label>
            <input
              id="file-input"
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              data-testid="file-input"
              aria-label="Select image file to upload"
            />
            
            {processingState === 'error' && (
              <button
                onClick={handleRetry}
                className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors focus-visible-ring"
                data-testid="retry-button"
                aria-label="Retry upload"
              >
                Retry Upload
              </button>
            )}
          </div>

          {/* Loading Indicator */}
          {processingState === 'uploading' && (
            <div className="mt-4" data-testid="loading-upload">
              <div className="flex items-center gap-2 text-blue-600">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                <span>Uploading image...</span>
              </div>
            </div>
          )}

          {processingState === 'processing' && (
            <div className="mt-4" data-testid="loading-processing">
              <div className="flex items-center gap-2 text-blue-600">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                <span>Enhancing image...</span>
              </div>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div
              className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700"
              role="alert"
              data-testid="error-message"
              aria-live="polite"
            >
              <strong>Error:</strong> {errorMessage}
              {originalImageUrl && processingState === 'error' && (
                <button
                  onClick={handleRetryEnhancement}
                  className="ml-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 focus-visible-ring"
                  data-testid="retry-enhancement-button"
                >
                  Retry Enhancement
                </button>
              )}
            </div>
          )}

          {/* Success Message */}
          {processingState === 'success' && (
            <div
              className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700"
              role="status"
              data-testid="success-message"
              aria-live="polite"
            >
              Image enhanced successfully!
            </div>
          )}
        </section>

        {/* Result Display Panel */}
        {originalImageUrl && (
          <section
            className="bg-white rounded-lg shadow-md p-6"
            aria-label="Result display panel"
          >
            <h2 className="text-xl font-semibold mb-4">Comparison View</h2>
            
            {enhancedImageUrl ? (
              <ImageComparison
                originalUrl={originalImageUrl}
                enhancedUrl={enhancedImageUrl}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
              />
            ) : (
              <div className="text-center py-12 text-gray-500" data-testid="empty-state">
                <p>Upload an image to see the enhancement results</p>
              </div>
            )}
          </section>
        )}

        {/* Empty State */}
        {!originalImageUrl && processingState === 'idle' && (
          <section
            className="bg-white rounded-lg shadow-md p-12 text-center"
            aria-label="Empty state"
          >
            <div className="text-gray-400 mb-4" data-testid="empty-state">
              <svg
                className="mx-auto h-24 w-24"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <p className="text-gray-600 text-lg">
              No image uploaded yet. Click "Choose File" above to get started.
            </p>
          </section>
        )}
      </div>
    </main>
  )
}

