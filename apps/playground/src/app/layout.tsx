import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Eden Editor — AI-Native Rich Text Editor',
  description: 'Playground for Eden Editor, an open-source AI-native rich text editor built on Lexical',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
