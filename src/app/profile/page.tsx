import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { ProfileForm } from "./profile-form";

export const metadata = { title: "Profil" };

export default async function ProfilePage() {
  const user = await requireUser();
  if (!user.profile) notFound();
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dein Profil</h1>
        <p className="text-sm text-gray-600">{user.email}</p>
      </div>
      <div className="card p-6">
        <ProfileForm profile={user.profile} />
      </div>
    </div>
  );
}
