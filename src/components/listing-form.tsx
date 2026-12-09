"use client";

/* eslint-disable @next/next/no-img-element */
import { useActionState, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CONDITIONS, LANGUAGES, RARITIES } from "@/lib/constants";
import { imageUrl } from "@/lib/format";
import type { ActionState, Listing } from "@/lib/types";
import { FormMessage, SubmitButton } from "./form-bits";

type Props = {
  userId: string;
  listing?: Listing;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
};

/** Verkleinert ein Foto im Browser auf max. 1200px und speichert es als JPEG. */
async function compressImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Bild konnte nicht verarbeitet werden"))), "image/jpeg", 0.85),
  );
}

export function ListingForm({ userId, listing, action }: Props) {
  const [state, formAction] = useActionState(action, undefined);
  const [imagePath, setImagePath] = useState<string | null>(listing?.image_path ?? null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const blob = await compressImage(file);
      const path = `${userId}/${crypto.randomUUID()}.jpg`;
      const supabase = createClient();
      const { error } = await supabase.storage
        .from("card-images")
        .upload(path, blob, { contentType: "image/jpeg" });
      if (error) throw error;
      // Vorher hochgeladenes, noch nicht gespeichertes Bild wieder entfernen
      if (imagePath && imagePath !== listing?.image_path) {
        await supabase.storage.from("card-images").remove([imagePath]);
      }
      setImagePath(path);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload fehlgeschlagen");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const preview = imageUrl(imagePath);

  return (
    <form action={formAction} className="grid gap-6 md:grid-cols-[240px_1fr]">
      {listing && <input type="hidden" name="id" value={listing.id} />}
      <input type="hidden" name="image_path" value={imagePath ?? ""} />

      {/* Foto */}
      <div className="space-y-2">
        <span className="label">Foto (optional)</span>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="relative block aspect-[63/88] w-full overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-white text-sm text-gray-500 transition hover:border-navy-800"
        >
          {preview ? (
            <img src={preview} alt="Vorschau" className="h-full w-full object-cover" />
          ) : (
            <span className="px-4">
              {uploading ? "Wird hochgeladen…" : "Tippen, um ein Foto aufzunehmen oder auszuwählen"}
            </span>
          )}
          {uploading && preview && (
            <span className="absolute inset-0 grid place-items-center bg-white/70">Wird hochgeladen…</span>
          )}
        </button>
        <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
        {preview && (
          <button type="button" onClick={() => setImagePath(null)} className="text-xs text-gray-500 hover:text-pirate">
            Foto entfernen
          </button>
        )}
        {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
      </div>

      {/* Daten */}
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <div>
            <label className="label" htmlFor="card_name">Kartenname *</label>
            <input id="card_name" name="card_name" required maxLength={120} defaultValue={listing?.card_name} className="input" placeholder="Monkey.D.Luffy" />
          </div>
          <div>
            <label className="label" htmlFor="card_code">Kartennummer</label>
            <input id="card_code" name="card_code" maxLength={20} defaultValue={listing?.card_code ?? ""} className="input font-mono uppercase" placeholder="OP05-119" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="set_name">Set / Edition</label>
            <input id="set_name" name="set_name" maxLength={80} defaultValue={listing?.set_name ?? ""} className="input" placeholder="Awakening of the New Era" />
          </div>
          <div>
            <label className="label" htmlFor="rarity">Seltenheit</label>
            <select id="rarity" name="rarity" defaultValue={listing?.rarity ?? ""} className="input">
              <option value="">– keine Angabe –</option>
              {RARITIES.map((r) => (
                <option key={r.value} value={r.value}>{r.value} – {r.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="condition">Zustand *</label>
            <select id="condition" name="condition" defaultValue={listing?.condition ?? "NM"} className="input">
              {CONDITIONS.map((c) => (
                <option key={c.value} value={c.value}>{c.value} – {c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="language">Sprache *</label>
            <select id="language" name="language" defaultValue={listing?.language ?? "EN"} className="input">
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_parallel" defaultChecked={listing?.is_parallel} className="h-4 w-4 accent-pirate" />
          Parallel / Alternate Art
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="price">Preis pro Stück (€) *</label>
            <input id="price" name="price" required inputMode="decimal" defaultValue={listing ? String(listing.price).replace(".", ",") : ""} className="input" placeholder="4,50" />
          </div>
          <div>
            <label className="label" htmlFor="quantity">Anzahl *</label>
            <input id="quantity" name="quantity" type="number" min={1} max={999} required defaultValue={listing?.quantity || 1} className="input" />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="comment">Kommentar</label>
          <textarea id="comment" name="comment" rows={3} maxLength={500} defaultValue={listing?.comment ?? ""} className="input" placeholder="z.B. leichter Kratzer hinten, kommt in Toploader" />
        </div>

        <FormMessage state={state} />
        <SubmitButton pendingText="Speichern…" className="btn-primary w-full sm:w-auto">
          {listing ? "Änderungen speichern" : "Angebot veröffentlichen"}
        </SubmitButton>
      </div>
    </form>
  );
}
