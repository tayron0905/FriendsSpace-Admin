# FriendsSpace

FriendsSpace ist ein öffentlich sichtbares Foto- und Videoalbum mit sozialem Feed und geschlossenem Mitgliederkreis. Der erste Admin richtet sein Konto einmalig mit dem serverseitigen Admin-Einrichtungskennwort ein; danach können neue Mitglieder ausschließlich über einen gültigen Einladungslink beitreten.

## Lokal starten
```bash
npm install
cp .env.example .env.local
# Supabase URL und anon key in .env.local eintragen
npm run dev
```

## Freunde über einen Link einladen
Das öffentliche Repository baut die App automatisch für GitHub Pages. Nach dem ersten erfolgreichen Lauf ist sie unter [tayron0905.github.io/FriendsSpace-Admin](https://tayron0905.github.io/FriendsSpace-Admin/) erreichbar. Falls GitHub Pages noch nicht eingeschaltet ist, wähle unter **Settings → Pages → Build and deployment → Source** die Option **GitHub Actions**.

Für Einladungslinks muss das Supabase Function Secret `SITE_URL` auf `https://tayron0905.github.io/FriendsSpace-Admin` zeigen. Die Seite und der Feed sind öffentlich erreichbar; neue Konten bleiben auf Admin-Einrichtung bzw. gültige Einladung beschränkt.

## Supabase einrichten
1. Supabase-Projekt erstellen.
2. Den vollständigen Inhalt von `supabase/schema.sql` im SQL Editor ausführen.
3. Für dein Projekt `knpmfhxqahwwdwefrwtk` die Datei `.env.example` nach `.env.local` kopieren. URL und veröffentlichbaren `sb_publishable_...`-Schlüssel sind dort bereits vorbereitet.
4. Supabase CLI installieren und im Projekt anmelden.
5. Edge Functions deployen:
   ```bash
   supabase functions deploy create-invite
   supabase functions deploy redeem-invite
   supabase functions deploy bootstrap-admin
   ```
6. In den Supabase Edge Function Secrets `SITE_URL=https://DEINE-DOMAIN` und `INITIAL_ADMIN_PASSWORD` setzen. Das zweite Secret muss dem gewünschten Einrichtungskennwort entsprechen und darf niemals in `.env`, Frontend-Code oder Git eingecheckt werden.
7. In Supabase Authentication öffentliche Registrierungen/Signups deaktivieren. Das Frontend bietet nur Anmeldung, einmalige Admin-Ersteinrichtung und Registrierung mit Einladung an.
8. Auf der Anmeldeseite **Ersten Admin einrichten** wählen. Das Einrichtungskennwort wird ausschließlich serverseitig geprüft. Die Funktion lässt genau einen ersten Admin zu; danach sind neue Konten nur noch mit Einladungslink möglich. Das Kennwort für die spätere Anmeldung wird separat gewählt.

## Enthalten
- Öffentlicher Feed und Fotoalbum
- Anmeldung, einmalige Admin-Ersteinrichtung und Einladungscode-Registrierung
- Beiträge mit Bild- und Video-Upload (max. 50 MB)
- Likes, Kommentare und In-App-Benachrichtigungen
- Mitgliederübersicht und Profilbearbeitung
- Highlights
- Einmalige, sieben Tage gültige Admin-Einladungslinks
- Supabase Row Level Security und Storage Policies
- GitHub Actions Build-Workflow

## Sicherheitsregeln
- Öffentliche Beiträge, Profile, Kommentare, Likes und Medien sind lesbar.
- Schreiben ist Mitgliedern vorbehalten; Profile können nur selbst bearbeitet werden.
- Einladungen werden serverseitig gehasht, laufen nach sieben Tagen ab und sind einmalig verwendbar.
- Nur Admins können Einladungen erstellen. Einladungscodes vergeben keine Adminrechte.
- Das Admin-Einrichtungskennwort liegt ausschließlich als Supabase Function Secret vor. Die erste Admin-Mitgliedschaft wird atomar beansprucht und kann nicht ein zweites Mal eingerichtet werden.
- Der Service-Role-Key wird ausschließlich in Edge Functions verwendet und gehört niemals in das Frontend.
- Es gibt keine Demo-Benutzer oder Beispieldatensätze im Repository.
