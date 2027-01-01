<div align="center">
  <img src="docs/img/icon.png" alt="Spotinik" width="96">
  <h1>Spotinik</h1>
  <p><strong>Un reproductor pequeño para tu Spotify.</strong></p>
  <p>Una app gratis para Windows que reproduce tu cuenta de Spotify Premium, escrita en Rust. En inglés, con el español a un clic.</p>

  <p>
    <a href="https://github.com/eyverode/spotinik/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/spotinik?style=flat-square&color=ff4b1f" alt="Última versión"></a>
    <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-333?style=flat-square" alt="Windows 10, 11">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/spotinik?style=flat-square&color=333" alt="MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/spotinik/">Web</a> ·
    <a href="https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe">Descargar</a> ·
    <a href="#demo">Ver la película</a> ·
    <a href="#funciones">Funciones</a> ·
    <a href="#instalación">Instalación</a> ·
    <a href="https://github.com/eyverode/spotinik/issues">Incidencias</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · Español · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Spotinik: un satélite pequeño da la vuelta a la Tierra y, con cada pitido, las letras del nombre adelgazan al paso de la señal" width="100%">
</p>

## Por qué Spotinik

Spotinik parte de [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust), de Codealuxz, con licencia MIT. El motor y la mayor parte del trabajo son suyos. Esta versión habla inglés y español, tiene su propio aspecto y no entrega tu sesión a nadie más que a Spotify, salvo que actives la sincronización.

| | SpotiRust 1.7.6 | Spotinik 1.0 |
| --- | --- | --- |
| Idioma | Francés | **Inglés o español** |
| Sincronizar tus dispositivos | Activado de entrada, por el servidor de su autor | **Apagado hasta que lo actives** |
| Actualizaciones | Se descargan e instalan solas | **Las descargas tú cuando quieras** |
| Protecciones de WebView2 | Aislamiento de sitios y SmartScreen apagados | **Como las deja Windows** |

<sub>Comparado leyendo el código de las dos, diciembre de 2026.</sub>

## Índice

- [Por qué Spotinik](#por-qué-spotinik)
- [Funciones](#funciones)
- [Demo](#demo)
- [Capturas](#capturas)
- [Instalación](#instalación)
- [Uso](#uso)
- [Compilar desde el código](#compilar-desde-el-código)
- [Notas](#notas)
- [Colaborar](#colaborar)
- [Licencia](#licencia)
- [Agradecimientos](#agradecimientos)
- [Star History](#star-history)

## Funciones

- **Sonido:** graves, reverberación, eco, 8D, velocidad y un ecualizador de hasta doce bandas, aplicados al momento por un motor escrito en Rust.
- **Letras:** línea a línea, junto a la canción o a pantalla completa.
- **Rebobinar:** elige un mes de tu pasado y escucha lo que te gustó o añadiste entonces.
- **Karaoke:** quita la voz de la canción en tu propio equipo. El modelo se descarga la primera vez.
- **Tu aspecto:** elige un color de acento o deja que lo elija la portada.
- **Un pitido:** el satélite de la esquina pita, sin sonido, cada vez que cambia la canción.

## Demo

https://github.com/user-attachments/assets/0aee7219-296b-480a-a73a-392efabf8d07

<sub>24 segundos, en inglés. Empieza sin sonido: actívalo.</sub>

## Capturas

<table>
  <tr>
    <td colspan="2"><img src="docs/img/home-en.webp" alt="Inicio, con una biblioteca inventada" width="100%"><br>Inicio, con una biblioteca inventada</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/img/effects-en.webp" alt="Efectos" width="100%"><br>Efectos</td>
    <td width="50%" valign="top"><img src="docs/img/lyrics-en.webp" alt="Letras" width="100%"><br>Letras</td>
  </tr>
</table>

## Instalación

1. Descarga [`spotinik-setup.exe`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe) y ábrelo. También hay una versión portátil, [`spotinik.zip`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik.zip).
2. Crea una app gratis en el panel de [Spotify](https://developer.spotify.com/dashboard), con la dirección que te muestra Spotinik, y marca «Web API» y «Web Playback SDK».
3. Pega su Client ID en Spotinik.
4. Entra en la página de Spotify, en tu navegador. Spotinik nunca ve tu contraseña.

El programa no está firmado, así que Windows puede decir que el editor es desconocido. `SHA256SUMS.txt`, en la misma versión, sirve para comprobar la descarga.

## Uso

| Para… | Pulsa |
| --- | --- |
| Reproducir o pausar | `Space` |
| Canción anterior o siguiente | `Ctrl+←` `Ctrl+→` |
| Retroceder o avanzar 5 segundos | `←` `→` |
| Volumen | `Ctrl+↑` `Ctrl+↓` |
| Dar me gusta a la canción | `Ctrl+L` |
| Buscar cualquier cosa | `Ctrl+K` |

Puedes cambiarlos en Ajustes, donde también está el idioma, en **Idioma y colores**.

## Compilar desde el código

Necesitas Rust estable, en Windows. Para recorrer todas las pantallas en los dos idiomas con una cuenta inventada, ejecuta `node test/ui.mjs`.

```sh
git clone https://github.com/eyverode/spotinik.git
cd spotinik/app
cargo test
cargo build --release
```

## Notas

- Necesitas Spotify Premium. Además, Spotify limita estas apps personales a cinco personas por Client ID.
- Spotinik no está hecha ni respaldada por Spotify, que puede cambiar sus reglas para apps externas en cualquier momento.
- El fundido y el Mix vienen apagados. [La política de Spotify](https://developer.spotify.com/policy) no permite que las apps mezclen canciones: piénsalo antes de activarlos.
- Si activas la sincronización, o entras en una sesión compartida, pasa por el servidor del autor de SpotiRust.
- Para encontrar letras y géneros, envía el título y el artista de cada canción a LRCLIB, lyrics.ovh, NetEase Music y Deezer.
- Solo se ha compilado y probado la versión para Windows. No descarga canciones para escuchar sin conexión.

## Colaborar

Errores, ideas, arreglos y traducciones son bienvenidos: empieza por [CONTRIBUTING.md](CONTRIBUTING.md). Las vulnerabilidades, en privado, como explica [SECURITY.md](SECURITY.md).

## Licencia

[MIT](LICENSE) © Codealuxz, eyverode

## Agradecimientos

- [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust), de Codealuxz: la app de la que nace Spotinik. Todo lo demás que incluye está en [NOTICE.txt](NOTICE.txt).
- Letra: [Geologica](https://github.com/googlefonts/geologica), con licencia SIL Open Font License.
- Música de la película: «Voxel Revolution», de [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), recortada y mezclada con efectos de sonido.

## Star History

<a href="https://www.star-history.com/?repos=eyverode%2Fspotinik&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
 </picture>
</a>
