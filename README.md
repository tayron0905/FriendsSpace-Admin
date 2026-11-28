# FriendsSpace

FriendsSpace ist ein öffentlich erreichbares Foto- und Videoalbum mit sozialem Feed und geschlossenem Mitgliederkreis. Der erste Admin richtet sein Konto einmalig ein; neue Mitglieder können danach über den dauerhaften Einladungslink beitreten.

## Lokal starten
```bash
npm install
cp .env.example .env.local
# Supabase URL und Publishable Key in .env.local eintragen
npm run dev
```

## Android-App bauen

Die Android-App verwendet dieselbe React-Oberfläche und dieselbe Supabase-Anbindung wie die Website. Das bestehende Website-Design und der GitHub-Pages-Build bleiben unverändert.

Voraussetzungen: Node.js 20+, Android Studio und ein installiertes Android SDK.

```bash
npm install
cp .env.example .env.local
# Supabase URL und Publishable Key in .env.local eintragen
npm run android:add       # nur beim ersten Einrichten
npm run android:sync      # Web-Build erstellen und in Android synchronisieren
npm run android:open      # Android-Projekt in Android Studio öffnen
```

Für einen automatischen Debug-APK-Build gibt es den GitHub-Actions-Workflow **Android APK**. Er läuft bei Änderungen am Android-Branch und bei Pull Requests nach `main`. Die fertige APK wird als Workflow-Artefakt **FriendsSpace-debug-apk** bereitgestellt. Für eine Veröffentlichung im Play Store muss später ein signiertes Release-AAB mit einem privaten Keystore erstellt werden.

## Freunde einladen
Die Website ist unter https://tayron0905.github.io/FriendsSpace-Admin/ erreichbar. Der Admin erstellt den Link einmal im Bereich Einladungen. Derselbe Link bleibt gültig und kann unbegrenzt oft verwendet werden. Teile ihn nur mit den gewünschten Freunden.

## Supabase einrichten
1. Erstelle ein Supabase-Projekt.
2. Führe `supabase/schema.sql` im SQL Editor aus.
3. Führe `supabase/migrations/20261127000000_permanent_invitation.sql` aus, damit der geschützte Speicher für den dauerhaften Einladungscode angelegt wird.
4. Trage Supabase URL und den öffentlichen Publishable Key in `.env.local` ein.
5. Installiere die Supabase CLI und melde dich an.
6. Deploye die Funktionen:
   ```bash
   supabase functions deploy create-invite
   supabase functions deploy redeem-invite
   supabase functions deploy bootstrap-admin
   ```
7. Setze in den Supabase Function Secrets `SITE_URL` und `INITIAL_ADMIN_PASSWORD`. Das Einrichtungskennwort darf niemals ins Frontend oder Git.
8. Deaktiviere öffentliche Registrierungen in Supabase Authentication.
9. Richte den ersten Admin über die Website ein. Die Admin-Ersteinrichtung funktioniert nur einmal.

## Enthalten
- Öffentlicher Feed und Fotoalbum
- Anmeldung, einmalige Admin-Ersteinrichtung und Einladungscode-Registrierung
- Beiträge mit Bild- und Video-Upload bis 50 MB
- Likes, Kommentare und Benachrichtigungen
- Mitgliederübersicht, Profile und Highlights
- Ein dauerhaft gültiger, wiederverwendbarer Admin-Einladungslink
- Supabase Row Level Security und Storage Policies
- GitHub Actions Build und Deployment

## Sicherheitsregeln
- Öffentliche Beiträge, Profile, Kommentare, Likes und Medien sind lesbar.
- Schreiben ist Mitgliedern vorbehalten; Profile können nur selbst bearbeitet werden.
- Der permanente Einladungscode liegt serverseitig in einer Tabelle ohne API-Zugriff für anonyme oder angemeldete Nutzer. Nur die Edge Functions lesen ihn.
- Alte, einmalige Einladungslinks bleiben bis zu ihrem Ablauf weiterhin gültig.
- Einladungscodes vergeben keine Adminrechte.
- Der Service-Role-Key wird ausschließlich in Edge Functions verwendet.
- Es gibt keine Demo-Benutzer oder Beispieldatensätze.
