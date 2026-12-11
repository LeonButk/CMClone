"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { imageUrl } from "@/lib/format";

type Props = {
  userId: string;
  /** Bild, das bereits gespeichert ist (beim Bearbeiten) */
  initialPath: string | null;
  /** Name des versteckten Formularfelds */
  name?: string;
};

/** Verkleinert ein Bild im Browser auf max. 1200px und speichert es als JPEG. */
async function compressImage(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // transparente PNGs bekommen weißen statt schwarzen Hintergrund
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Bild konnte nicht verarbeitet werden"))),
      "image/jpeg",
      0.85,
    ),
  );
}

const firstImage = (items: DataTransferItemList | null | undefined) => {
  for (const item of Array.from(items ?? [])) {
    if (item.kind === "file" && item.type.startsWith("image/")) return item.getAsFile();
  }
  return null;
};

export function ImagePicker({ userId, initialPath, name = "image_path" }: Props) {
  const [path, setPath] = useState<string | null>(initialPath);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Aktuellen Pfad für Event-Handler griffbereit halten
  const pathRef = useRef(path);
  useEffect(() => {
    pathRef.current = path;
  }, [path]);

  async function upload(file: Blob) {
    setError(null);
    setUploading(true);
    try {
      const blob = await compressImage(file);
      const newPath = `${userId}/${crypto.randomUUID()}.jpg`;
      const supabase = createClient();
      const { error } = await supabase.storage
        .from("card-images")
        .upload(newPath, blob, { contentType: "image/jpeg" });
      if (error) throw error;
      // Ein vorher hochgeladenes, noch nicht gespeichertes Bild wieder entfernen
      const prev = pathRef.current;
      if (prev && prev !== initialPath) {
        await supabase.storage.from("card-images").remove([prev]);
      }
      setPath(newPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload fehlgeschlagen");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  // Strg+V / Cmd+V irgendwo auf der Seite (außer beim Tippen von Text)
  const uploadRef = useRef(upload);
  useEffect(() => {
    uploadRef.current = upload;
  });
  useEffect(() => {
    function onPaste(e: ClipboardEvent) {
      const file = firstImage(e.clipboardData?.items);
      if (!file) return; // normaler Text-Paste in Eingabefelder bleibt unberührt
      e.preventDefault();
      uploadRef.current(file);
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  // Button „Aus Zwischenablage“ (v.a. für Handys / ohne Tastatur)
  async function pasteFromButton() {
    setError(null);
    if (!navigator.clipboard?.read) {
      setError("Dein Browser erlaubt das nicht per Button – drücke Strg+V (Mac: Cmd+V) auf der Seite.");
      return;
    }
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const type = item.types.find((t) => t.startsWith("image/"));
        if (type) return upload(await item.getType(type));
      }
      setError("In der Zwischenablage ist kein Bild. Tipp: Rechtsklick aufs Bild → „Bild kopieren“.");
    } catch {
      setError("Zugriff auf die Zwischenablage verweigert – drücke stattdessen Strg+V (Mac: Cmd+V).");
    }
  }

  const preview = imageUrl(path);

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={path ?? ""} />
      <span className="label">Foto (optional)</span>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = firstImage(e.dataTransfer.items) ?? e.dataTransfer.files[0];
          if (file?.type.startsWith("image/")) upload(file);
        }}
        className={`relative block aspect-[63/88] w-full overflow-hidden rounded-xl border-2 border-dashed bg-white text-sm text-gray-500 transition hover:border-navy-800 ${
          dragging ? "border-pirate bg-red-50" : "border-gray-300"
        }`}
      >
        {preview ? (
          <img src={preview} alt="Vorschau" className="h-full w-full object-cover" />
        ) : (
          <span className="block px-4">
            {uploading ? (
              "Wird hochgeladen…"
            ) : (
              <>
                <span className="block font-medium text-gray-700">Foto hinzufügen</span>
                <span className="mt-1 block text-xs">
                  Klicken, Bild hierher ziehen oder mit <kbd className="rounded bg-gray-100 px-1">Strg</kbd>+
                  <kbd className="rounded bg-gray-100 px-1">V</kbd> einfügen
                </span>
              </>
            )}
          </span>
        )}
        {uploading && preview && (
          <span className="absolute inset-0 grid place-items-center bg-white/70">Wird hochgeladen…</span>
        )}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
        }}
        className="hidden"
      />
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        <button
          type="button"
          onClick={pasteFromButton}
          disabled={uploading}
          className="text-xs font-medium text-navy-800 hover:text-pirate"
        >
          📋 Aus Zwischenablage einfügen
        </button>
        {preview && (
          <button type="button" onClick={() => setPath(null)} className="text-xs text-gray-500 hover:text-pirate">
            Foto entfernen
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
