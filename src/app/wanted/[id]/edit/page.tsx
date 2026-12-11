import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { updateWanted } from "@/app/actions/wanted";
import { WantedForm } from "@/components/wanted-form";
import type { WantedCard } from "@/lib/types";

export const metadata = { title: "Suche bearbeiten" };

export default async function EditWantedPage({ params }: PageProps<"/wanted/[id]/edit">) {
  const { id } = await params;
  const user = await requireUser();
  const supabase = await createClient();
  const { data: wanted } = await supabase
    .from("wanted_cards")
    .select("*")
    .eq("id", Number(id))
    .eq("user_id", user.id)
    .maybeSingle<WantedCard>();
  if (!wanted) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Suche bearbeiten</h1>
      <div className="card p-5 sm:p-6">
        <WantedForm userId={user.id} wanted={wanted} action={updateWanted} />
      </div>
    </div>
  );
}
