import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'User Management Admin Portal',
  description: 'Standalone admin portal for user and partner management',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">{children}</body>
    </html>
  )
}