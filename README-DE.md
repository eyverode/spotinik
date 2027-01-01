<div align="center">
  <img src="docs/img/icon.png" alt="Spotinik" width="96">
  <h1>Spotinik</h1>
  <p><strong>Ein kleiner Player für dein Spotify.</strong></p>
  <p>Eine kostenlose Windows-App, die dein Spotify-Premium-Konto abspielt, geschrieben in Rust. Auf Englisch, Spanisch ist einen Klick entfernt.</p>

  <p>
    <a href="https://github.com/eyverode/spotinik/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/spotinik?style=flat-square&color=ff4b1f" alt="Neueste Version"></a>
    <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-333?style=flat-square" alt="Windows 10, 11">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/spotinik?style=flat-square&color=333" alt="MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/spotinik/">Website</a> ·
    <a href="https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe">Herunterladen</a> ·
    <a href="#demo">Film ansehen</a> ·
    <a href="#funktionen">Funktionen</a> ·
    <a href="#installation">Installation</a> ·
    <a href="https://github.com/eyverode/spotinik/issues">Issues</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · Deutsch · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Spotinik: Ein kleiner Satellit umkreist die Erde, und bei jedem Piepton werden die Buchstaben des Namens dünn, wenn das Signal sie durchquert" width="100%">
</p>

## Warum Spotinik

Spotinik baut auf [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust) von Codealuxz auf, unter der MIT-Lizenz. Der Motor und der größte Teil der Arbeit stammen von dort. Diese Version spricht Englisch und Spanisch, hat ein eigenes Aussehen und gibt deine Anmeldung nur an Spotify weiter, solange du den Abgleich nicht einschaltest.

| | SpotiRust 1.7.6 | Spotinik 1.0 |
| --- | --- | --- |
| Sprache | Französisch | **Englisch oder Spanisch** |
| Abgleich zwischen deinen Geräten | Von Anfang an aktiv, über den Server des Autors | **Aus, bis du ihn einschaltest** |
| Updates | Werden von selbst geladen und installiert | **Du lädst sie, wann du willst** |
| Schutzfunktionen von WebView2 | Website-Isolierung und SmartScreen abgeschaltet | **So, wie Windows sie einstellt** |

<sub>Verglichen durch Lesen des Codes beider Apps, Dezember 2026.</sub>

## Inhaltsverzeichnis

- [Warum Spotinik](#warum-spotinik)
- [Funktionen](#funktionen)
- [Demo](#demo)
- [Screenshots](#screenshots)
- [Installation](#installation)
- [Bedienung](#bedienung)
- [Aus dem Quellcode bauen](#aus-dem-quellcode-bauen)
- [Hinweise](#hinweise)
- [Mitmachen](#mitmachen)
- [Lizenz](#lizenz)
- [Danksagung](#danksagung)
- [Star History](#star-history)

## Funktionen

- **Klang:** Bass, Hall, Echo, 8D, Geschwindigkeit und ein Equalizer mit bis zu zwölf Bändern, live angewendet von einem in Rust geschriebenen Motor.
- **Songtexte:** Zeile für Zeile, neben dem Song oder im Vollbild.
- **Rewind:** Wähle einen Monat aus deiner Vergangenheit und höre, was dir damals gefiel oder was du hinzugefügt hast.
- **Karaoke:** nimmt die Stimme aus dem Song, auf deinem eigenen Computer. Das Modell wird beim ersten Mal geladen.
- **Dein Aussehen:** Wähle eine Akzentfarbe oder überlass sie dem Cover.
- **Ein Piepton:** Der Satellit in der Ecke piept lautlos, sobald der Song wechselt.

## Demo

https://github.com/user-attachments/assets/0aee7219-296b-480a-a73a-392efabf8d07

<sub>24 Sekunden, auf Englisch. Startet stumm: Ton einschalten.</sub>

## Screenshots

<table>
  <tr>
    <td colspan="2"><img src="docs/img/home-en.webp" alt="Startseite mit einer erfundenen Bibliothek" width="100%"><br>Startseite mit einer erfundenen Bibliothek</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/img/effects-en.webp" alt="Effekte" width="100%"><br>Effekte</td>
    <td width="50%" valign="top"><img src="docs/img/lyrics-en.webp" alt="Songtexte" width="100%"><br>Songtexte</td>
  </tr>
</table>

## Installation

1. Lade [`spotinik-setup.exe`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe) herunter und öffne die Datei. Es gibt auch eine portable Version, [`spotinik.zip`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik.zip).
2. Erstelle im Dashboard von [Spotify](https://developer.spotify.com/dashboard) eine kostenlose App mit der Adresse, die Spotinik dir zeigt, und hake „Web API“ und „Web Playback SDK“ an.
3. Füge ihre Client ID in Spotinik ein.
4. Melde dich auf der Seite von Spotify in deinem Browser an. Spotinik sieht dein Passwort nie.

Das Programm ist nicht signiert, deshalb meldet Windows vielleicht einen unbekannten Herausgeber. Mit `SHA256SUMS.txt` aus derselben Version kannst du den Download prüfen.

## Bedienung

| Aktion | Taste |
| --- | --- |
| Abspielen oder pausieren | `Space` |
| Vorheriger oder nächster Titel | `Ctrl+←` `Ctrl+→` |
| 5 Sekunden zurück oder vor | `←` `→` |
| Lautstärke | `Ctrl+↑` `Ctrl+↓` |
| Aktuellen Titel mit „Gefällt mir“ markieren | `Ctrl+L` |
| Alles durchsuchen | `Ctrl+K` |

Du kannst sie in den Einstellungen ändern. Dort ist auch die Sprache, unter **Language and colours**.

## Aus dem Quellcode bauen

Du brauchst stabiles Rust unter Windows. Mit `node test/ui.mjs` gehst du alle Ansichten in beiden Sprachen mit einem erfundenen Konto durch.

```sh
git clone https://github.com/eyverode/spotinik.git
cd spotinik/app
cargo test
cargo build --release
```

## Hinweise

- Du brauchst Spotify Premium. Spotify begrenzt solche persönlichen Apps außerdem auf fünf Personen je Client ID.
- Spotinik wird von Spotify weder hergestellt noch unterstützt. Spotify kann die Regeln für fremde Apps jederzeit ändern.
- Überblendung und Mix sind aus. [Die Richtlinie von Spotify](https://developer.spotify.com/policy) erlaubt Apps nicht, Songs ineinander zu mischen. Überleg es dir, bevor du sie einschaltest.
- Wenn du den Abgleich einschaltest oder einer gemeinsamen Sitzung beitrittst, läuft das über den Server des Autors von SpotiRust.
- Um Songtexte und Genres zu finden, sendet es Titel und Interpret jedes Songs an LRCLIB, lyrics.ovh, NetEase Music und Deezer.
- Nur die Windows-Version wurde gebaut und getestet. Downloads zum Offline-Hören gibt es nicht.

## Mitmachen

Fehler, Ideen, Korrekturen und Übersetzungen sind willkommen: Fang mit [CONTRIBUTING.md](CONTRIBUTING.md) an. Sicherheitslücken bitte vertraulich melden, wie [SECURITY.md](SECURITY.md) erklärt.

## Lizenz

[MIT](LICENSE) © Codealuxz, eyverode

## Danksagung

- [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust) von Codealuxz: die App, aus der Spotinik entstanden ist. Alles Weitere, was enthalten ist, steht in [NOTICE.txt](NOTICE.txt).
- Schrift: [Geologica](https://github.com/googlefonts/geologica), unter der SIL Open Font License.
- Filmmusik: „Voxel Revolution“ von [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), gekürzt und mit Soundeffekten gemischt.

## Star History

<a href="https://www.star-history.com/?repos=eyverode%2Fspotinik&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
 </picture>
</a>
