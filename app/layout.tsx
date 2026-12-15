import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Literata } from "next/font/google";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StudySprint",
  description: "Flashcards with Leitner boxes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${atkinson.variable} ${literata.variable}`}>
      <body className="antialiased">
        <div className="mx-auto min-h-screen max-w-2xl px-4 py-8 sm:px-6 sm:py-12">{children}</div>
      </body>
    </html>
  );
}
