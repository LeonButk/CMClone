import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { ProfileForm } from "./profile-form";

export const metadata = { title: "Profil" };

export default async function ProfilePage() {
  const user = await requireUser();
  if (!user.profile) notFound();
  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <h1 className="page-title">Profil</h1>
        <p className="page-intro">{user.email}</p>
      </div>
      <div className="card p-6">
        <ProfileForm profile={user.profile} />
      </div>
    </div>
  );
}
