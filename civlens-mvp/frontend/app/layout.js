import './globals.css'

export const metadata = {
  title: 'CivLens - Civic Grievance Platform',
  description: 'Report civic issues instantly',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
