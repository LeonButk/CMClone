import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "./login-form";

export const metadata = { title: "Anmelden" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/";
  const notice = sp.error === "confirm" ? "Der Link konnte nicht automatisch angemeldet werden. Falls deine E-Mail bestätigt wurde, melde dich einfach hier an." : undefined;
  return (
    <AuthShell title="Anmelden" subtitle="Melde dich an, um eure Sammlungen zu sehen.">
      <LoginForm next={next} notice={notice} />
      <p className="mt-6 text-sm text-muted">
        Noch kein Account?{" "}
        <Link href="/signup" className="link font-medium">Registrieren</Link>
      </p>
    </AuthShell>
  );
}
