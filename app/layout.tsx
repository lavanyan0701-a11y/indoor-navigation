import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Smart Indoor Navigation | CSE Block Ground Floor',
  description:
    'GPS-free indoor wayfinder for CSE Block Ground Floor using Dijkstra shortest-path algorithm, QR check-in, voice search, and Kannada/English voice directions.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-blue-200 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
