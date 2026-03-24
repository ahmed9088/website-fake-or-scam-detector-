import './globals.css'

export const metadata = {
  title: 'Scam & Fake Website Detector',
  description: 'Instantly analyze and detect malicious, scam, or fake websites using intelligent security checks.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
