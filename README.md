# Mein Training

Ein Trainingstagebuch für Krafttraining als Web-App. Sie läuft ohne Konto und nach dem ersten Öffnen auch ohne Internet.

Alle Einträge liegen nur im Speicher des eigenen Geräts. In diesem Repository stehen keine Trainingsdaten. Bitte lade hier auch keine Sicherungsdateien hoch.

## Auf dem iPhone einrichten

1. Öffne die Seite in Safari.
2. Tippe auf Teilen und dann auf "Zum Home-Bildschirm".
3. Öffne die App über das Icon und spiele unter Plan eine Sicherung ein oder lege deine Übungen an.

## Testversion

Unter `test/` liegt eine zweite Version zum Ausprobieren. Sie hat ein eigenes Icon und speichert getrennt von der normalen App (Schlüssel beginnen mit `test.`).

Diese Stellen in `test/` unterscheiden sich absichtlich und werden nicht übernommen: `TEST=true`, der Titel und `apple-mobile-web-app-title` in `index.html`, dazu `manifest.webmanifest`, `sw.js` und die Icons. Bei `TEST=false` nutzt der Code die Schlüssel der normalen App.
