import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "./login-form";

export const metadata = { title: "Anmelden" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/";
  const notice = sp.error === "confirm" ? "Der Link konnte nicht automatisch angemeldet werden. Falls deine E-Mail bestätigt wurde, melde dich einfach hier an." : undefined;
  return (
    <AuthShell title="Willkommen zurück" subtitle="Melde dich an, um Karten zu kaufen und zu verkaufen.">
      <LoginForm next={next} notice={notice} />
      <p className="mt-5 text-center text-sm text-gray-600">
        Noch kein Account?{" "}
        <Link href="/signup" className="font-semibold text-pirate hover:underline">Registrieren</Link>
      </p>
    </AuthShell>
  );
}
