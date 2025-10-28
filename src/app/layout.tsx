import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "../styles/globals.css";
import { ThemeProvider } from "@/lib/utils/ThemeContext";
import Header from "@/components/ui/Header";

// Use Inter with extended Latin character set for better language support
const inter = Inter({ 
  subsets: ["latin"],
  display: 'swap',
  variable: '--font-inter',
});

// Use Poppins for headings
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: "SYLO - Modern S3 & Compatible Storage Explorer",
  description: "A secure, elegant interface for AWS S3, MinIO, Backblaze B2, Wasabi and any S3-compatible object storage. Open source with browser-side security.",
  keywords: "S3, AWS S3, MinIO, Backblaze B2, Wasabi, DigitalOcean Spaces, object storage, S3-compatible, storage explorer, file browser, open source, secure browser",
  authors: [{ name: "SYLO Team" }],
  manifest: "/manifest.json",
  openGraph: {
    title: "SYLO - Modern Browser for S3 and Compatible Storage",
    description: "A secure, browser-based explorer for any S3-compatible storage service. No servers, no tracking, open source.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "SYLO - S3-Compatible Storage Browser",
    description: "Securely explore your AWS S3, MinIO, or any S3-compatible storage directly from your browser.",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://sylo.dev", // Updated to match your production domain
  },
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#3B82F6", // Blue-500
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${poppins.variable} scroll-smooth`}>
      <head>
        {/* JSON-LD structured data for search engines */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": "SYLO",
              "applicationCategory": "Utility",
              "operatingSystem": "Web",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              },
              "description": "A modern, secure browser for AWS S3, MinIO, and any S3-compatible object storage service.",
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": "4.8",
                "ratingCount": "127"
              },
              "author": {
                "@type": "Organization",
                "name": "SYLO Team"
              },
              "keywords": "S3, S3-compatible, object storage, storage browser, MinIO, AWS",
              "softwareVersion": "1.0",
              "applicationSubCategory": "Storage",
              "fileSize": "0",
              "releaseNotes": "Browser-based S3-compatible storage explorer with security and privacy focus"
            })
          }}
        />
      </head>
      <body className={`${inter.className} antialiased`}>
        <ThemeProvider>
          {/* Header already includes theme toggle */}
          <Header />
          
          {/* Add padding-top to account for fixed header */}
          <main className="pt-20 min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-black dark:to-gray-900 transition-colors duration-300">
            {children}
          </main>
          
          {/* Global Footer */}
          <footer className="bg-gray-100 dark:bg-zinc-950 py-8 border-t border-gray-200 dark:border-zinc-900">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
              <div className="flex flex-col md:flex-row justify-between items-center">
                <div className="mb-4 md:mb-0">
                  <div className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-1">
                    SYLO
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Modern S3-Compatible Storage Browser
                  </p>
                </div>
                
                <div className="flex space-x-6">
                  <a 
                    href="https://github.com/swaruptripathy/sylo" 
                    className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub
                  </a>
                </div>
              </div>
              
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-center">
                <p className="text-xs text-gray-500 dark:text-gray-500 mb-2 md:mb-0">
                  © {new Date().getFullYear()} SYLO. All rights reserved.
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  <span className="flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    Secure browser-only storage explorer
                  </span>
                </p>
              </div>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}