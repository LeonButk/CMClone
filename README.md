# OP Market 🏴‍☠️

Ein kleiner Cardmarket für euren Freundeskreis: One Piece Karten einstellen, finden,
Kaufanfrage schicken, persönlich übergeben – ohne Versand- und Servicegebühren.

**Technik:** Next.js (Hosting auf Vercel) + Supabase (Datenbank, Logins, Kartenfotos).
Beides ist für eure Größe kostenlos.

## Funktionen

- Registrierung nur mit **Einladungscode** (wird in der Datenbank geprüft, nicht umgehbar)
- Karten einstellen: Name, Kartennummer (z.B. OP05-119), Set, Seltenheit, Zustand
  (MT/NM/EX/GD/LP/PL/PO wie bei Cardmarket), Sprache, Parallel/Alt Art, Preis, Anzahl, Foto
- Marktplatz mit Suche, Filtern und Sortierung
- **Kaufanfragen** mit optionalem Preisvorschlag → Verkäufer nimmt an/lehnt ab,
  Bestand wird automatisch reduziert, bei 0 → „verkauft“
- Profil mit Kontaktinfo (z.B. Discord/WhatsApp) und Ort, öffentliche Verkäuferseite
- Alles nur für eingeloggte Mitglieder sichtbar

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

## Gut zu wissen

- **Einladungscode ändern:** im SQL Editor
  `update private.settings set value = 'NEUER-CODE' where key = 'invite_code';`
- **Supabase Free Tier:** 500 MB Datenbank, 1 GB Fotos – reicht für tausende Karten.
  Projekte, die **7 Tage gar nicht benutzt** werden, pausiert Supabase; im Dashboard
  mit einem Klick wieder starten.
- **Bezahlung** läuft nicht über die Seite – das macht ihr bei der Übergabe (bar/PayPal Freunde).
- Ein Mitglied entfernen: Supabase → Authentication → Users → User löschen
  (seine Angebote werden mit gelöscht).

## Projektstruktur

```
supabase/schema.sql        Tabellen, Zugriffsregeln (RLS), Einladungscode, Foto-Speicher
src/proxy.ts               Login-Pflicht für alle Seiten, Session-Erneuerung
src/app/actions/           Server-Logik (Login, Angebote, Anfragen, Profil)
src/app/page.tsx           Marktplatz mit Suche/Filter
src/app/listing/[id]/      Kartendetails, Kaufanfrage, Bearbeiten
src/app/sell/              Karte einstellen
src/app/me/                Meine Angebote
src/app/requests/          Ein- und ausgehende Kaufanfragen
src/app/profile/           Eigenes Profil
src/app/u/[username]/      Verkäuferseite
```
