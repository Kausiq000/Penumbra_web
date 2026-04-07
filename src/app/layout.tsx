import type { Metadata } from 'next'
import { Syne, Geist, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const syne = Syne({ 
  subsets: ['latin'], 
  weight: ['800'],
  variable: '--font-syne' 
})

const geist = Geist({ 
  subsets: ['latin'], 
  variable: '--font-geist' 
})

const jetbrains = JetBrains_Mono({ 
  subsets: ['latin'], 
  variable: '--font-mono' 
})

export const metadata: Metadata = {
  title: "PENUMBRA",
  description: "Illuminating the Invisible Web.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${syne.variable} ${geist.variable} ${jetbrains.variable}`}>
      <head>
        <link href="https://api.fontshare.com/v2/css?f[]=clash-display@600,700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-geist bg-[#000000] text-white antialiased min-h-screen overflow-x-hidden selection:bg-blue-500/30">
        {children}
      </body>
    </html>
  );
}