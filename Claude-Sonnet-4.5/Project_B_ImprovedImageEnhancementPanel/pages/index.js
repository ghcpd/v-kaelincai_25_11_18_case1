import { useState, useRef, useEffect } from 'react';
import Head from 'next/head';
import UploadPanel from '../components/UploadPanel';
import ControlPanel from '../components/ControlPanel';
import ResultPanel from '../components/ResultPanel';
import { enhanceImage } from '../utils/imageEnhancement';

export default function Home() {
  const [originalImage, setOriginalImage] = useState(null);
  const [enhancedImage, setEnhancedImage] = useState(null);
  const [viewMode, setViewMode] = useState('A');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleImageUpload = async (file) => {
    setError(null);
    setIsLoading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 100);

      // Read the file
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        clearInterval(progressInterval);
        setUploadProgress(100);
        
        const dataUrl = e.target.result;
        
        // Validate image by loading it
        const img = new Image();
        
        img.onload = async () => {
          setOriginalImage(dataUrl);
          
          // Enhance the image
          try {
            const enhanced = await enhanceImage(dataUrl);
            setEnhancedImage(enhanced);
            setViewMode('A');
            setIsLoading(false);
          } catch (enhanceError) {
            setError('Enhancement failed. Please try again.');
            setIsLoading(false);
          }
        };
        
        img.onerror = () => {
          clearInterval(progressInterval);
          setError('Failed to load image. The file may be corrupted.');
          setIsLoading(false);
          setOriginalImage(null);
          setEnhancedImage(null);
        };
        
        img.src = dataUrl;
      };
      
      reader.onerror = () => {
        clearInterval(progressInterval);
        setError('Failed to read file. Please try again.');
        setIsLoading(false);
      };
      
      reader.readAsDataURL(file);
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    setOriginalImage(null);
    setEnhancedImage(null);
    setViewMode('A');
  };

  const handleViewChange = (mode) => {
    setViewMode(mode);
  };

  return (
    <>
      <Head>
        <title>Project B - Image Enhancement Panel</title>
        <meta name="description" content="Advanced image enhancement panel with before/after comparison" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <header className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              Image Enhancement Panel
            </h1>
            <p className="text-gray-600">
              Upload an image to see AI-powered enhancements with before/after comparison
            </p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Upload Panel */}
            <div className="lg:col-span-3">
              <UploadPanel 
                onUpload={handleImageUpload}
                isLoading={isLoading}
                error={error}
                uploadProgress={uploadProgress}
              />
            </div>

            {/* Control Panel */}
            <div className="lg:col-span-9">
              {originalImage && enhancedImage && !isLoading && (
                <ControlPanel
                  viewMode={viewMode}
                  onViewChange={handleViewChange}
                />
              )}

              {/* Result Panel */}
              <ResultPanel
                originalImage={originalImage}
                enhancedImage={enhancedImage}
                viewMode={viewMode}
                isLoading={isLoading}
                error={error}
                onRetry={handleRetry}
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
