import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Improved Image Enhancement Panel',
  description: 'Image upload with enhancement and comparison views',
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

