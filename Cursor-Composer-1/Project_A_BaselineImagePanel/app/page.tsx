'use client'

import { useState } from 'react'

export default function Home() {
  const [imageUrl, setImageUrl] = useState<string | null>(null)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setImageUrl(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <main className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl mb-4">Image Upload Panel</h1>
        
        <div className="mb-4">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="mb-4"
            data-testid="file-input"
          />
        </div>

        {imageUrl && (
          <div>
            <img
              src={imageUrl}
              alt="Uploaded image"
              className="max-w-full h-auto"
              data-testid="uploaded-image"
            />
          </div>
        )}
      </div>
    </main>
  )
}

