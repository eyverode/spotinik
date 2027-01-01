# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| [Latest release](https://github.com/eyverode/spotinik/releases/latest) | Yes |
| Anything older | No |

Spotinik doesn't look for updates by itself: get the [latest release](https://github.com/eyverode/spotinik/releases/latest) before you report.

## Reporting a Vulnerability

Please don't report security vulnerabilities through public GitHub issues or pull requests.

Instead, report them through GitHub's [private vulnerability reporting](https://github.com/eyverode/spotinik/security/advisories/new). You can find out more about the process [here](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability).

Say which version you used, the steps to repeat it and what someone could get from it. Leave out your tokens and your Client ID.

You should get a reply within 7 days. If the vulnerability is accepted, a fix will be released and a security advisory published, crediting you unless you ask not to be. If it's declined, you'll be told why.

Please don't disclose the vulnerability publicly until a fix has been released.

## What counts

- A web page, or another program without special rights, that reads your Spotify token or controls the player through `127.0.0.1:8888`.
- The name of a song, playlist or person that runs code in the window.
- A plugin that gets more than the permissions it asked for.
- A secret written to the log or to the backup file.
- Spotinik sending your login, or anything beyond the title and artist of a song, to a server other than Spotify's without you turning it on.

## What doesn't

- What a plugin does with the permissions you gave it. Plugins are code written by other people: install only the ones you trust.
- The title and artist of each song going to LRCLIB, lyrics.ovh, NetEase Music and Deezer, which is how it finds lyrics and genres.
- Syncing and shared sessions, which are off by default, going through the server of SpotiRust's author. Settings say so before you turn them on.
- Problems in Spotify's own player, its API or WebView2. Report those to Spotify or Microsoft.
- Windows warning that the publisher is unknown. The program isn't signed; `SHA256SUMS.txt`, in the same release, lets you check the download.
- A computer that is already under someone else's control.
