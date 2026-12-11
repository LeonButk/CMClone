import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Header } from "@/components/header";
import { BanGate } from "@/components/ban-gate";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Flex Binder", template: "%s · Flex Binder" },
  description: "Zeigt euch gegenseitig eure One Piece Kartensammlungen.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
          <BanGate>{children}</BanGate>
        </main>
        <footer className="py-6 text-center text-xs text-gray-400">
          Flex Binder · private Sammlungs-Plattform unter Freunden · keine Verkaufsplattform – angegebene Werte sind persönliche Sammlerwerte
        </footer>
      </body>
    </html>
  );
}
