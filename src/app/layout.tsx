import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import ClientLayout from '@/components/ClientLayout';
import AgentationWrapper from '@/components/AgentationWrapper';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Shree Ji Tracker — Barcode Dispatch System',
  description: 'Production barcode generation and dispatch tracking for Shree Ji International Industries',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ClientLayout>{children}</ClientLayout>
        {/* Agentation: click any UI element to annotate it for AI agents (dev only) */}
        {process.env.NODE_ENV === 'development' && <AgentationWrapper />}
      </body>
    </html>
  );
}
