<div align="center">
  <img src="docs/img/icon.png" alt="Spotinik" width="96">
  <h1>Spotinik</h1>
  <p><strong>Un petit lecteur pour votre Spotify.</strong></p>
  <p>Une application Windows gratuite qui lit votre compte Spotify Premium, écrite en Rust. En anglais, avec l’espagnol à un clic.</p>

  <p>
    <a href="https://github.com/eyverode/spotinik/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/spotinik?style=flat-square&color=ff4b1f" alt="Dernière version"></a>
    <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-333?style=flat-square" alt="Windows 10, 11">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/spotinik?style=flat-square&color=333" alt="MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/spotinik/">Site web</a> ·
    <a href="https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe">Télécharger</a> ·
    <a href="#démo">Voir le film</a> ·
    <a href="#fonctions">Fonctions</a> ·
    <a href="#installation">Installation</a> ·
    <a href="https://github.com/eyverode/spotinik/issues">Tickets</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · français · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Spotinik : un petit satellite tourne autour de la Terre et, à chaque bip, les lettres du nom s’amincissent au passage du signal" width="100%">
</p>

## Pourquoi Spotinik

Spotinik part de [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust), de Codealuxz, sous licence MIT. Le moteur et l’essentiel du travail sont les siens. Cette version parle anglais et espagnol, a sa propre apparence et ne transmet votre connexion qu’à Spotify, sauf si vous activez la synchronisation.

| | SpotiRust 1.7.6 | Spotinik 1.0 |
| --- | --- | --- |
| Langue | Français | **Anglais ou espagnol** |
| Synchronisation entre vos appareils | Active d’origine, par le serveur de son auteur | **Désactivée tant que vous ne l’activez pas** |
| Mises à jour | Téléchargées et installées toutes seules | **Vous les téléchargez quand vous voulez** |
| Protections de WebView2 | Isolation des sites et SmartScreen désactivés | **Telles que Windows les règle** |

<sub>Comparaison faite en lisant le code des deux, décembre 2026.</sub>

## Sommaire

- [Pourquoi Spotinik](#pourquoi-spotinik)
- [Fonctions](#fonctions)
- [Démo](#démo)
- [Captures d’écran](#captures-décran)
- [Installation](#installation)
- [Utilisation](#utilisation)
- [Compiler depuis les sources](#compiler-depuis-les-sources)
- [Remarques](#remarques)
- [Contribuer](#contribuer)
- [Licence](#licence)
- [Remerciements](#remerciements)
- [Star History](#star-history)

## Fonctions

- **Son :** basses, réverbération, écho, 8D, vitesse et un égaliseur jusqu’à douze bandes, appliqués en direct par un moteur écrit en Rust.
- **Paroles :** ligne par ligne, à côté du titre ou en plein écran.
- **Rewind :** choisissez un mois de votre passé et écoutez ce que vous aviez aimé ou ajouté.
- **Karaoké :** la voix est retirée du titre, sur votre propre ordinateur. Le modèle est téléchargé la première fois.
- **Votre style :** choisissez une couleur d’accent ou laissez la pochette décider.
- **Un bip :** le satellite du coin émet un bip, en silence, à chaque changement de titre.

## Démo

https://github.com/user-attachments/assets/0aee7219-296b-480a-a73a-392efabf8d07

<sub>24 secondes, en anglais. La vidéo démarre sans le son : activez-le.</sub>

## Captures d’écran

<table>
  <tr>
    <td colspan="2"><img src="docs/img/home-en.webp" alt="Accueil, avec une bibliothèque inventée" width="100%"><br>Accueil, avec une bibliothèque inventée</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/img/effects-en.webp" alt="Effets" width="100%"><br>Effets</td>
    <td width="50%" valign="top"><img src="docs/img/lyrics-en.webp" alt="Paroles" width="100%"><br>Paroles</td>
  </tr>
</table>

## Installation

1. Téléchargez [`spotinik-setup.exe`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe) et ouvrez-le. Il existe aussi une version portable, [`spotinik.zip`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik.zip).
2. Créez une application gratuite sur le tableau de bord de [Spotify](https://developer.spotify.com/dashboard), avec l’adresse que Spotinik vous montre, et cochez « Web API » et « Web Playback SDK ».
3. Collez son Client ID dans Spotinik.
4. Connectez-vous sur la page de Spotify, dans votre navigateur. Spotinik ne voit jamais votre mot de passe.

Le programme n’est pas signé : Windows peut indiquer que l’éditeur est inconnu. `SHA256SUMS.txt`, dans la même version, permet de vérifier le téléchargement.

## Utilisation

| Pour… | Appuyez sur |
| --- | --- |
| Lire ou mettre en pause | `Space` |
| Titre précédent ou suivant | `Ctrl+←` `Ctrl+→` |
| Reculer ou avancer de 5 secondes | `←` `→` |
| Volume | `Ctrl+↑` `Ctrl+↓` |
| Aimer le titre en cours | `Ctrl+L` |
| Chercher n’importe quoi | `Ctrl+K` |

Vous pouvez les changer dans les réglages, où se trouve aussi la langue, sous **Language and colours**.

## Compiler depuis les sources

Il faut Rust stable, sous Windows. Pour parcourir tous les écrans dans les deux langues avec un compte inventé, lancez `node test/ui.mjs`.

```sh
git clone https://github.com/eyverode/spotinik.git
cd spotinik/app
cargo test
cargo build --release
```

## Remarques

- Il faut Spotify Premium. Spotify limite aussi ces applications personnelles à cinq personnes par Client ID.
- Spotinik n’est ni créé ni approuvé par Spotify, qui peut changer à tout moment ses règles pour les applications externes.
- Le fondu enchaîné et le Mix sont désactivés. [Les règles de Spotify](https://developer.spotify.com/policy) interdisent aux applications de mélanger des titres : réfléchissez-y avant de les activer.
- Si vous activez la synchronisation ou rejoignez une session partagée, cela passe par le serveur de l’auteur de SpotiRust.
- Pour trouver les paroles et les genres, il envoie le titre et l’artiste de chaque morceau à LRCLIB, lyrics.ovh, NetEase Music et Deezer.
- Seule la version Windows a été compilée et testée. Il n’y a pas de téléchargement pour l’écoute hors ligne.

## Contribuer

Bugs, idées, corrections et traductions sont les bienvenus : commencez par [CONTRIBUTING.md](CONTRIBUTING.md). Signalez les failles en privé, comme l’explique [SECURITY.md](SECURITY.md).

## Licence

[MIT](LICENSE) © Codealuxz, eyverode

## Remerciements

- [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust), de Codealuxz : l’application dont Spotinik est issu. Tout ce qu’il contient d’autre figure dans [NOTICE.txt](NOTICE.txt).
- Police : [Geologica](https://github.com/googlefonts/geologica), sous licence SIL Open Font License.
- Musique du film : « Voxel Revolution » de [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), raccourcie et mixée avec des effets sonores.

## Star History

<a href="https://www.star-history.com/?repos=eyverode%2Fspotinik&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
 </picture>
</a>
