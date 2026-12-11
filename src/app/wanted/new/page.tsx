import { requireUser } from "@/lib/auth";
import { createWanted } from "@/app/actions/wanted";
import { WantedForm } from "@/components/wanted-form";

export const metadata = { title: "Ich suche…" };

export default async function NewWantedPage() {
  const user = await requireUser();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Ich suche…</h1>
        <p className="text-sm text-gray-600">Sag deinen Freunden, welche Karte dir noch fehlt.</p>
      </div>
      <div className="card p-5 sm:p-6">
        <WantedForm userId={user.id} action={createWanted} />
      </div>
    </div>
  );
}
