import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import { cookies } from "next/headers";
import { Header } from "@/components/header";
import { BanGate } from "@/components/ban-gate";
import "./globals.css";

const publicSans = Public_Sans({ variable: "--font-public-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Flex Binder", template: "%s – Flex Binder" },
  description: "Zeigt euch gegenseitig eure One Piece Kartensammlungen.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Gespeicherte Wahl (hell/dunkel); ohne Wahl folgt das CSS der Systemeinstellung
  const theme = (await cookies()).get("theme")?.value;
  const themeClass = theme === "dark" || theme === "light" ? theme : "";
  return (
    <html lang="de" className={`${publicSans.variable} ${themeClass} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
          <BanGate>{children}</BanGate>
        </main>
        <footer className="mx-auto w-full max-w-6xl px-4">
          <p className="py-8 text-xs text-faint">
            Flex Binder ist eine private Sammlungs-Plattform unter Freunden, keine Verkaufsplattform. Angegebene Werte
            sind persönliche Sammlerwerte.
          </p>
        </footer>
      </body>
    </html>
  );
}
