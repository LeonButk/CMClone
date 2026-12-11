import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { logout } from "@/app/actions/auth";

/** Zeigt gesperrten Nutzern statt der Seite nur einen Hinweis. */
export async function BanGate({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user?.ban) return children;

  return (
    <div className="card mx-auto mt-10 max-w-md p-8 text-center">
      <p className="text-4xl">🔒</p>
      <h1 className="mt-2 text-xl font-bold">Dein Account wurde gesperrt</h1>
      <p className="mt-2 text-sm text-gray-600">Gesperrt am {formatDate(user.ban.banned_at)}.</p>
      {user.ban.reason && (
        <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">Grund: {user.ban.reason}</p>
      )}
      <p className="mt-3 text-sm text-gray-500">Wenn du denkst, dass das ein Fehler ist, sprich den Admin direkt an.</p>
      <form action={logout} className="mt-6">
        <button className="btn-secondary">Abmelden</button>
      </form>
    </div>
  );
}
