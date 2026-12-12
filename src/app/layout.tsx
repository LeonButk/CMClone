import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import { Header } from "@/components/header";
import { BanGate } from "@/components/ban-gate";
import "./globals.css";

const publicSans = Public_Sans({ variable: "--font-public-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Flex Binder", template: "%s – Flex Binder" },
  description: "Zeigt euch gegenseitig eure One Piece Kartensammlungen.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${publicSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-10">
          <BanGate>{children}</BanGate>
        </main>
        <footer className="mx-auto w-full max-w-6xl px-4">
          <p className="border-t border-line py-6 text-xs text-faint">
            Flex Binder ist eine private Sammlungs-Plattform unter Freunden, keine Verkaufsplattform. Angegebene Werte
            sind persönliche Sammlerwerte.
          </p>
        </footer>
      </body>
    </html>
  );
}
