import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import type { ReactNode } from 'react';
import GoogleAnalytics from '@/providers/GoogleAnalytics';
import ReactQueryProvider from '@/providers/ReactQueryProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'React Query App Movies',
  description: 'Application using React Query to get Movies from TMDB',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // ThemePicker replaces data-theme with the saved theme once it mounts.
    <html
      lang="en"
      className="flex flex-col items-center overflow-x-hidden"
      data-theme="default"
      suppressHydrationWarning>
      <body className={`${inter.className} max-w-96 md:max-w-screen-xl w-full`}>
        <NuqsAdapter>
          <ReactQueryProvider>
            <main>{children}</main>
          </ReactQueryProvider>
        </NuqsAdapter>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
