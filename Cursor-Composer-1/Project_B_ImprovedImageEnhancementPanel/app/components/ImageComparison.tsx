'use client'

import { useState, useEffect } from 'react'

export type ViewMode = 'A' | 'B' | 'A|B'

interface ImageComparisonProps {
  originalUrl: string
  enhancedUrl: string
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
}

export default function ImageComparison({
  originalUrl,
  enhancedUrl,
  viewMode,
  onViewModeChange,
}: ImageComparisonProps) {
  const [sliderPosition, setSliderPosition] = useState(50)

  useEffect(() => {
    // Reset slider position when view mode changes
    if (viewMode === 'A|B') {
      setSliderPosition(50)
    }
  }, [viewMode])

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderPosition(Number(e.target.value))
  }

  return (
    <div className="w-full" data-testid="image-comparison">
      {/* View Mode Selector */}
      <div
        className="flex gap-2 mb-4 justify-center"
        role="tablist"
        aria-label="Image view mode selector"
      >
        {(['A', 'B', 'A|B'] as ViewMode[]).map((mode) => (
          <button
            key={mode}
            onClick={() => onViewModeChange(mode)}
            className={`px-4 py-2 rounded-lg font-medium transition-all focus-visible-ring ${
              viewMode === mode
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            role="tab"
            aria-selected={viewMode === mode}
            aria-controls={`view-${mode}`}
            data-testid={`view-mode-${mode}`}
          >
            {mode === 'A' ? 'Original' : mode === 'B' ? 'Enhanced' : 'Split View'}
          </button>
        ))}
      </div>

      {/* Image Display Area */}
      <div
        className="relative w-full bg-gray-100 rounded-lg overflow-hidden"
        style={{ minHeight: '400px' }}
        role="tabpanel"
        id={`view-${viewMode}`}
        aria-labelledby={`view-mode-${viewMode}`}
      >
        {viewMode === 'A' && (
          <img
            src={originalUrl}
            alt="Original image"
            className="w-full h-auto"
            data-testid="original-image"
          />
        )}

        {viewMode === 'B' && (
          <img
            src={enhancedUrl}
            alt="Enhanced image"
            className="w-full h-auto"
            data-testid="enhanced-image"
          />
        )}

        {viewMode === 'A|B' && (
          <div className="relative w-full h-full" data-testid="split-view">
            {/* Original (Left) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
            >
              <img
                src={originalUrl}
                alt="Original image (left side)"
                className="w-full h-auto"
              />
            </div>

            {/* Enhanced (Right) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 0 0 ${sliderPosition}%)` }}
            >
              <img
                src={enhancedUrl}
                alt="Enhanced image (right side)"
                className="w-full h-auto"
              />
            </div>

            {/* Slider Control */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-blue-600 cursor-ew-resize z-10"
              style={{ left: `${sliderPosition}%` }}
              role="slider"
              aria-valuenow={sliderPosition}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Split view slider"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') {
                  setSliderPosition(Math.max(0, sliderPosition - 5))
                } else if (e.key === 'ArrowRight') {
                  setSliderPosition(Math.min(100, sliderPosition + 5))
                }
              }}
            >
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-blue-600 rounded-full border-2 border-white shadow-lg"></div>
            </div>
          </div>
        )}

        {/* Slider Input (for A|B view) */}
        {viewMode === 'A|B' && (
          <div className="mt-4 px-4 pb-4">
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPosition}
              onChange={handleSliderChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              aria-label="Adjust split view position"
              data-testid="split-slider"
            />
          </div>
        )}
      </div>
    </div>
  )
}

