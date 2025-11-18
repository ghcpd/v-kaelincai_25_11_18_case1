import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Baseline Image Upload Panel',
  description: 'Basic image upload and display',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

