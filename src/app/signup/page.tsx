import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { SignupForm } from "./signup-form";

export const metadata = { title: "Registrieren" };

export default function SignupPage() {
  return (
    <AuthShell title="Crew beitreten" subtitle="Nur mit Einladungscode – Flex Binder ist nur für unseren Freundeskreis.">
      <SignupForm />
      <p className="mt-5 text-center text-sm text-gray-600">
        Schon registriert?{" "}
        <Link href="/login" className="font-semibold text-pirate hover:underline">Anmelden</Link>
      </p>
    </AuthShell>
  );
}
