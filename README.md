# Flex Binder 🃏

Eine private Sammlungs-Plattform für euren Freundeskreis: Zeigt eure One Piece Karten her,
gebt ihnen einen Sammlerwert, schickt Anfragen auf Karten anderer und sagt, welche Karten
euch noch fehlen.

**Technik:** Next.js (Hosting auf Vercel) + Supabase (Datenbank, Logins, Kartenfotos).
Beides ist für eure Größe kostenlos.

## Funktionen

- **Ausstellen:** alle Binder eurer Freunde mit Suche, Filtern und Sortierung
- **Ich suche:** Suchanzeigen („diese Karte fehlt mir noch“) mit optionalem Wunschwert.
  Auf der Suche werden passende Karten aus den Bindern angezeigt, und auf einer Karte steht,
  wie viele Leute sie suchen.
- **Angebote auf Suchen:** Wer eine gesuchte Karte hat, schickt direkt auf der Suchanzeige ein
  Angebot (Zustand, Sprache, Anzahl, Wert, Nachricht, optional eine Karte aus dem eigenen Binder).
  Die suchende Person nimmt an oder lehnt ab; die gesuchte Anzahl sinkt, bei 0 → „gefunden“.
- **Mein Binder:** eigene Karten mit Name, Kartennummer (z.B. OP05-119), Set, Seltenheit,
  Zustand (MT/NM/EX/GD/LP/PL/PO), Sprache, Parallel/Alt Art, optionalem Wert, Anzahl, Foto
- **Fotos:** hochladen, mit dem Handy aufnehmen, hineinziehen oder mit **Strg+V** direkt
  aus der Zwischenablage einfügen (z.B. „Bild kopieren“ im Browser)
- **Anfragen** auf Karten mit optionalem Wertvorschlag → Besitzer nimmt an/lehnt ab,
  die Anzahl wird automatisch reduziert, bei 0 → „vergeben“
- **Tausch vorschlagen:** statt eines Werts eine Karte aus dem eigenen Binder anbieten
  („Ich gebe dir dafür …“). Beim Annehmen wird die Anzahl **beider** Karten reduziert.
- Registrierung nur mit **Einladungscode** (wird in der Datenbank geprüft)
- **Admin-Dashboard** (`/admin`): Übersicht, alle Nutzer mit E-Mail und letztem Login,
  alle Anfragen und Angebote, alle Karten und Suchen (mit Löschen), Accounts sperren/entsperren,
  Einladungscode anzeigen und neu erzeugen
- Profil mit Kontaktinfo und Ort, öffentliche Binder-Seite pro Person
- Alles nur für eingeloggte Mitglieder sichtbar

## Update von „OP Market“

Wer das alte Schema schon ausgeführt hat: einfach die **aktuelle** `supabase/schema.sql`
noch einmal komplett im SQL Editor ausführen. Das ist unschädlich – bestehende Daten und
der Einladungscode bleiben erhalten, neu dazu kommt die Tabelle für „Ich suche“.

## Einrichtung (ca. 15 Minuten)

### 1. Supabase-Projekt anlegen
1. Auf <https://supabase.com> kostenlos registrieren → **New project** (Region z.B. Frankfurt).
2. **SQL Editor** öffnen, den Inhalt von [`supabase/schema.sql`](supabase/schema.sql) einfügen.
   **Vorher** in Zeile ~16 `BITTE-AENDERN` durch euren eigenen Einladungscode ersetzen. → **Run**.
3. **Authentication → Sign In / Providers → Email**: „Confirm email“ **ausschalten** (empfohlen).
   Der kostenlose Supabase-Mailversand schafft nur wenige Mails pro Stunde – unter Freunden
   reicht der Einladungscode als Schutz.
4. **Project Settings → API**: `Project URL` und den `anon`/`publishable` Key kopieren.

### 2. Lokal testen (optional)
```bash
cp .env.example .env.local   # Werte aus Schritt 1.4 eintragen
npm install
npm run dev                  # → http://localhost:3000
```

### 3. Auf Vercel veröffentlichen
1. Projekt auf GitHub hochladen.
2. Auf <https://vercel.com> → **Add New → Project** → Repo importieren.
3. Unter **Environment Variables** eintragen:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. **Deploy**. Fertig – Link und Einladungscode an die Freunde schicken.
5. In Supabase unter **Authentication → URL Configuration** die Vercel-Adresse als
   **Site URL** eintragen (wichtig, falls ihr E-Mail-Bestätigung doch nutzt).

## Admin werden

Nach dem Ausführen von `schema.sql` im SQL Editor (Benutzernamen anpassen):

```sql
update public.profiles set is_admin = true where username = 'DEIN_NAME';
```

Danach erscheint im Menü der Punkt **Admin**. Nur über diesen SQL-Befehl kann jemand Admin werden.

**Sperren** wirkt sofort: Gesperrte sehen nur noch einen Hinweis, können nichts mehr anlegen,
ihre Karten und Suchen sind für andere unsichtbar, offene Anfragen/Angebote werden beendet.
Zusätzlich wird – sofern Supabase es erlaubt – der Login gesperrt. Damit sich niemand mit
einer neuen E-Mail wieder registriert: im Dashboard einen **neuen Einladungscode** erzeugen
und nur an die anderen weitergeben.

## Gut zu wissen

- **Einladungscode ändern:** im Admin-Dashboard per Klick, oder im SQL Editor
  `update private.settings set value = 'NEUER-CODE' where key = 'invite_code';`
- **Supabase Free Tier:** 500 MB Datenbank, 1 GB Fotos – reicht für tausende Karten.
  Projekte, die **7 Tage gar nicht benutzt** werden, pausiert Supabase; im Dashboard
  mit einem Klick wieder starten.
- Die Seite wickelt **keine Zahlungen** ab. Was ihr nach einer Anfrage untereinander ausmacht, ist eure Sache.
- **Aufräumen:** Erledigte Anfragen und Angebote (angenommen/abgelehnt/zurückgezogen) löscht die Datenbank
  30 Tage nach der letzten Statusänderung automatisch (täglicher Job um 03:17 UTC über pg_cron).
  Kontrolle im SQL Editor: `select * from cron.job_run_details order by start_time desc limit 5;`
- Ein Mitglied entfernen: Supabase → Authentication → Users → User löschen
  (seine Karten und Suchen werden mit gelöscht).

## Projektstruktur

```
supabase/schema.sql        Tabellen, Zugriffsregeln (RLS), Einladungscode, Foto-Speicher (mehrfach ausführbar)
src/proxy.ts               Login-Pflicht für alle Seiten, Session-Erneuerung
src/app/actions/           Server-Logik (Login, Karten, Suchen, Anfragen, Profil)
src/app/page.tsx           „Ausstellen“ mit Suche/Filter
src/app/card/[id]/         Kartendetails, Anfrage, Bearbeiten
src/app/add/               Karte ausstellen
src/app/binder/            Mein Binder
src/app/wanted/            „Ich suche“ (Liste, Detail mit Treffern, neu, bearbeiten)
src/app/requests/          Ein- und ausgehende Anfragen und Angebote
src/app/admin/             Admin-Dashboard
src/components/image-picker.tsx  Foto-Upload inkl. Zwischenablage
src/app/profile/           Eigenes Profil
src/app/u/[username]/      Verkäuferseite
```
