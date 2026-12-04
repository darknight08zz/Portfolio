import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from 'next-themes';
import Navbar from '@/components/Navbar';
import CustomCursor from '@/components/ui/CustomCursor';
import LenisProvider from '@/components/LenisProvider';
import { ScrollProgress } from '@/components/ui/ScrollProgress';
import PageTransition from '@/components/PageTransition';
import { AmbientBackground } from '@/components/ui/AmbientBackground';

export const metadata: Metadata = {
  title: 'Ujjwal Prajapati — Software Engineer & Frontend Developer',
  description: 'Software Engineer and Frontend Developer building scalable, interactive and user-centric web applications.',
  keywords: ['Ujjwal Prajapati', 'Software Engineer', 'Frontend Developer', 'Next.js', 'React', 'TypeScript'],
  icons: {
    icon: '/icon.svg',
  },
  openGraph: {
    title: 'Ujjwal Prajapati — Software Engineer & Frontend Developer',
    description: 'Software Engineer and Frontend Developer building scalable, interactive and user-centric web applications.',
    url: 'https://portfolio-ten-rho-5rwffdr5ms.vercel.app',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[var(--bg-primary)] text-[var(--text-primary)] antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          storageKey="portfolio-theme-v2"
          enableSystem={false}
          disableTransitionOnChange={false}
        >
          <LenisProvider>
            {/* Ambient Architectural Grid + Contour Background */}
            <AmbientBackground />

            {/* Scroll Progress Bar */}
            <ScrollProgress />

            {/* Refined Desktop Target Cursor */}
            <CustomCursor />

            {/* Fixed Editorial Navigation */}
            <Navbar />

            {/* Main Content */}
            <main className="relative z-[2]">
              <PageTransition>{children}</PageTransition>
            </main>
          </LenisProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
