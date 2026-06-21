import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mix Mobile — Telefonlar do\'koni',
  description: 'Yangi va ishlatilgan telefonlar. Toshkent va Namangan filiallari.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
