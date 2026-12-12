import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { logout } from "@/app/actions/auth";

/** Zeigt gesperrten Nutzern statt der Seite nur einen Hinweis. */
export async function BanGate({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user?.ban) return children;

  return (
    <div className="mx-auto mt-4 max-w-md">
      <h1 className="page-title">Dein Account ist gesperrt</h1>
      <p className="mt-2 text-sm text-muted">Gesperrt am {formatDate(user.ban.banned_at)}.</p>
      {user.ban.reason && <p className="mt-3 text-sm">Grund: {user.ban.reason}</p>}
      <p className="mt-3 text-sm text-muted">Wenn du denkst, dass das ein Fehler ist, sprich den Admin direkt an.</p>
      <form action={logout} className="mt-6">
        <button className="btn-secondary">Abmelden</button>
      </form>
    </div>
  );
}
