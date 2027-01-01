<div align="center">
  <img src="docs/img/icon.png" alt="Spotinik" width="96">
  <h1>Spotinik</h1>
  <p><strong>A small player for your Spotify.</strong></p>
  <p>A free Windows app that plays your Spotify Premium account, written in Rust. In English, with Spanish one click away.</p>

  <p>
    <a href="https://github.com/eyverode/spotinik/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/spotinik?style=flat-square&color=ff4b1f" alt="Latest release"></a>
    <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-333?style=flat-square" alt="Windows 10, 11">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/spotinik?style=flat-square&color=333" alt="MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/spotinik/">Website</a> ·
    <a href="https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe">Download</a> ·
    <a href="#demo">Watch the film</a> ·
    <a href="#features">Features</a> ·
    <a href="#installation">Installation</a> ·
    <a href="https://github.com/eyverode/spotinik/issues">Issues</a>
  </p>

  <p><sub>English · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Spotinik: a small satellite goes around the Earth and, with each beep, the letters of the name grow thin as the signal crosses them" width="100%">
</p>

## Why Spotinik

Spotinik is built on [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust), by Codealuxz, under the MIT license. The engine and most of the work are theirs. This version speaks English and Spanish, has its own look and gives your login to nobody but Spotify, unless you turn syncing on.

| | SpotiRust 1.7.6 | Spotinik 1.0 |
| --- | --- | --- |
| Language | French | **English or Spanish** |
| Syncing between your devices | On by default, through its author’s server | **Off until you turn it on** |
| Updates | Downloads and installs them by itself | **You download them when you want** |
| WebView2 protections | Site isolation and SmartScreen turned off | **Left as Windows sets them** |

<sub>Compared by reading the code of both, December 2026.</sub>

## Table of contents

- [Why Spotinik](#why-spotinik)
- [Features](#features)
- [Demo](#demo)
- [Screenshots](#screenshots)
- [Installation](#installation)
- [Usage](#usage)
- [Building from source](#building-from-source)
- [Notes](#notes)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgements](#acknowledgements)
- [Star History](#star-history)

## Features

- **Sound:** bass, reverb, echo, 8D, speed and an equaliser with up to twelve bands, applied live by an engine written in Rust.
- **Lyrics:** line by line, next to the song or across the whole screen.
- **Rewind:** pick a month from your past and play what you liked or added then.
- **Karaoke:** it takes the voice out of the song, on your own computer. The model is downloaded the first time.
- **Your look:** pick an accent colour, or let the cover choose it.
- **A beep:** the satellite in the corner beeps, in silence, each time the song changes.

## Demo

https://github.com/user-attachments/assets/0aee7219-296b-480a-a73a-392efabf8d07

<sub>24 seconds, in English. It starts muted: turn the sound on.</sub>

## Screenshots

<table>
  <tr>
    <td colspan="2"><img src="docs/img/home-en.webp" alt="Home, with a made-up library" width="100%"><br>Home, with a made-up library</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/img/effects-en.webp" alt="Effects" width="100%"><br>Effects</td>
    <td width="50%" valign="top"><img src="docs/img/lyrics-en.webp" alt="Lyrics" width="100%"><br>Lyrics</td>
  </tr>
</table>

## Installation

1. Download [`spotinik-setup.exe`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe) and open it. There is also a portable version, [`spotinik.zip`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik.zip).
2. Create a free app on the [Spotify](https://developer.spotify.com/dashboard) dashboard, with the address that Spotinik shows you, and tick “Web API” and “Web Playback SDK”.
3. Paste its Client ID in Spotinik.
4. Log in on Spotify’s page, in your browser. Spotinik never sees your password.

The program isn’t signed, so Windows may say the publisher is unknown. `SHA256SUMS.txt`, in the same release, lets you check the download.

## Usage

| To… | Press |
| --- | --- |
| Play or pause | `Space` |
| Previous or next track | `Ctrl+←` `Ctrl+→` |
| Back or forward 5 seconds | `←` `→` |
| Volume | `Ctrl+↑` `Ctrl+↓` |
| Like the current track | `Ctrl+L` |
| Search for anything | `Ctrl+K` |

You can change them in Settings, where the language is too, under **Language and colours**.

## Building from source

You need stable Rust, on Windows. To walk through every screen in both languages with a made-up account, run `node test/ui.mjs`.

```sh
git clone https://github.com/eyverode/spotinik.git
cd spotinik/app
cargo test
cargo build --release
```

## Notes

- You need Spotify Premium. Spotify also limits these personal apps to five people for each Client ID.
- Spotinik isn’t made or endorsed by Spotify, which can change its rules for outside apps at any time.
- Crossfade and Mix are off. [Spotify’s policy](https://developer.spotify.com/policy) doesn’t allow apps to blend songs, so think about it before you turn them on.
- If you turn syncing on, or join a shared session, it goes through the server of SpotiRust’s author.
- To find lyrics and genres, it sends the title and artist of each song to LRCLIB, lyrics.ovh, NetEase Music and Deezer.
- Only the Windows version has been built and tested. There are no downloads for listening offline.

## Contributing

Bugs, ideas, fixes and translations are welcome: start with [CONTRIBUTING.md](CONTRIBUTING.md). Report vulnerabilities in private, as [SECURITY.md](SECURITY.md) explains.

## License

[MIT](LICENSE) © Codealuxz, eyverode

## Acknowledgements

- [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust), by Codealuxz: the app that Spotinik comes from. Everything else it includes is in [NOTICE.txt](NOTICE.txt).
- Font: [Geologica](https://github.com/googlefonts/geologica), under the SIL Open Font License.
- Film music: “Voxel Revolution” by [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), shortened and mixed with sound effects.

## Star History

<a href="https://www.star-history.com/?repos=eyverode%2Fspotinik&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
 </picture>
</a>
