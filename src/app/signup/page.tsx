import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { SignupForm } from "./signup-form";

export const metadata = { title: "Registrieren" };

export default function SignupPage() {
  return (
    <AuthShell title="Registrieren" subtitle="Du brauchst einen Einladungscode. Flex Binder ist nur für unseren Freundeskreis.">
      <SignupForm />
      <p className="mt-6 text-sm text-muted">
        Schon registriert?{" "}
        <Link href="/login" className="link font-medium">Anmelden</Link>
      </p>
    </AuthShell>
  );
}
