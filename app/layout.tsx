import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '心流岛 · FlowIsland',
  description: '基于智谱AI的注意力质量多维测评与韧性重塑平台',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="h-full">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="h-full antialiased" style={{ position: 'relative', zIndex: 1 }}>
        {children}
      </body>
    </html>
  )
}
