import { requireUser } from "@/lib/auth";
import { createWanted } from "@/app/actions/wanted";
import { WantedForm } from "@/components/wanted-form";

export const metadata = { title: "Suche eintragen" };

export default async function NewWantedPage() {
  const user = await requireUser();
  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Suche eintragen</h1>
        <p className="page-intro">Sag deinen Freunden, welche Karte dir noch fehlt.</p>
      </div>
      <WantedForm userId={user.id} action={createWanted} />
    </div>
  );
}
