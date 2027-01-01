<div align="center">
  <img src="docs/img/icon.png" alt="Spotinik" width="96">
  <h1>Spotinik</h1>
  <p><strong>Um player pequeno para o seu Spotify.</strong></p>
  <p>Um app grátis para Windows que toca a sua conta do Spotify Premium, escrito em Rust. Em inglês, com o espanhol a um clique.</p>

  <p>
    <a href="https://github.com/eyverode/spotinik/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/spotinik?style=flat-square&color=ff4b1f" alt="Última versão"></a>
    <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-333?style=flat-square" alt="Windows 10, 11">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/spotinik?style=flat-square&color=333" alt="MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/spotinik/">Site</a> ·
    <a href="https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe">Baixar</a> ·
    <a href="#demonstração">Ver o filme</a> ·
    <a href="#recursos">Recursos</a> ·
    <a href="#instalação">Instalação</a> ·
    <a href="https://github.com/eyverode/spotinik/issues">Issues</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · Português · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Spotinik: um pequeno satélite dá a volta na Terra e, a cada bipe, as letras do nome afinam quando o sinal passa por elas" width="100%">
</p>

## Por que Spotinik

O Spotinik parte do [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust), de Codealuxz, sob a licença MIT. O motor e a maior parte do trabalho são dele. Esta versão fala inglês e espanhol, tem visual próprio e só entrega o seu login ao Spotify, a menos que você ligue a sincronização.

| | SpotiRust 1.7.6 | Spotinik 1.0 |
| --- | --- | --- |
| Idioma | Francês | **Inglês ou espanhol** |
| Sincronização entre seus dispositivos | Ligada de início, pelo servidor do autor | **Desligada até você ligar** |
| Atualizações | Baixa e instala sozinho | **Você baixa quando quiser** |
| Proteções do WebView2 | Isolamento de sites e SmartScreen desligados | **Como o Windows define** |

<sub>Comparação feita lendo o código dos dois, dezembro de 2026.</sub>

## Índice

- [Por que Spotinik](#por-que-spotinik)
- [Recursos](#recursos)
- [Demonstração](#demonstração)
- [Capturas de tela](#capturas-de-tela)
- [Instalação](#instalação)
- [Uso](#uso)
- [Compilar a partir do código](#compilar-a-partir-do-código)
- [Observações](#observações)
- [Como contribuir](#como-contribuir)
- [Licença](#licença)
- [Agradecimentos](#agradecimentos)
- [Star History](#star-history)

## Recursos

- **Som:** graves, reverberação, eco, 8D, velocidade e um equalizador de até doze bandas, aplicados na hora por um motor escrito em Rust.
- **Letras:** linha por linha, ao lado da música ou em tela cheia.
- **Rewind:** escolha um mês do seu passado e ouça o que você curtiu ou adicionou naquela época.
- **Karaokê:** tira a voz da música, no seu próprio computador. O modelo é baixado na primeira vez.
- **Seu visual:** escolha uma cor de destaque ou deixe a capa escolher.
- **Um bipe:** o satélite do canto apita, em silêncio, sempre que a música muda.

## Demonstração

https://github.com/user-attachments/assets/0aee7219-296b-480a-a73a-392efabf8d07

<sub>24 segundos, em inglês. Começa sem som: ative-o.</sub>

## Capturas de tela

<table>
  <tr>
    <td colspan="2"><img src="docs/img/home-en.webp" alt="Início, com uma biblioteca inventada" width="100%"><br>Início, com uma biblioteca inventada</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/img/effects-en.webp" alt="Efeitos" width="100%"><br>Efeitos</td>
    <td width="50%" valign="top"><img src="docs/img/lyrics-en.webp" alt="Letras" width="100%"><br>Letras</td>
  </tr>
</table>

## Instalação

1. Baixe o [`spotinik-setup.exe`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe) e abra. Também há uma versão portátil, [`spotinik.zip`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik.zip).
2. Crie um app grátis no painel do [Spotify](https://developer.spotify.com/dashboard), com o endereço que o Spotinik mostra, e marque “Web API” e “Web Playback SDK”.
3. Cole o Client ID dele no Spotinik.
4. Entre pela página do Spotify, no seu navegador. O Spotinik nunca vê a sua senha.

O programa não é assinado, então o Windows pode dizer que o fornecedor é desconhecido. O `SHA256SUMS.txt`, na mesma versão, serve para conferir o download.

## Uso

| Para… | Pressione |
| --- | --- |
| Tocar ou pausar | `Space` |
| Música anterior ou próxima | `Ctrl+←` `Ctrl+→` |
| Voltar ou avançar 5 segundos | `←` `→` |
| Volume | `Ctrl+↑` `Ctrl+↓` |
| Curtir a música atual | `Ctrl+L` |
| Buscar qualquer coisa | `Ctrl+K` |

Você pode mudá-los nas configurações, onde também fica o idioma, em **Language and colours**.

## Compilar a partir do código

Você precisa do Rust estável, no Windows. Para percorrer todas as telas nos dois idiomas com uma conta inventada, rode `node test/ui.mjs`.

```sh
git clone https://github.com/eyverode/spotinik.git
cd spotinik/app
cargo test
cargo build --release
```

## Observações

- É preciso ter Spotify Premium. O Spotify também limita esses apps pessoais a cinco pessoas por Client ID.
- O Spotinik não é feito nem endossado pelo Spotify, que pode mudar as regras para apps externos a qualquer momento.
- Crossfade e Mix vêm desligados. [A política do Spotify](https://developer.spotify.com/policy) não permite que apps misturem músicas: pense nisso antes de ligar.
- Se você ligar a sincronização ou entrar em uma sessão compartilhada, ela passa pelo servidor do autor do SpotiRust.
- Para encontrar letras e gêneros, ele envia o título e o artista de cada música para LRCLIB, lyrics.ovh, NetEase Music e Deezer.
- Só a versão para Windows foi compilada e testada. Não há downloads para ouvir offline.

## Como contribuir

Erros, ideias, correções e traduções são bem-vindos: comece pelo [CONTRIBUTING.md](CONTRIBUTING.md). Relate vulnerabilidades em particular, como explica o [SECURITY.md](SECURITY.md).

## Licença

[MIT](LICENSE) © Codealuxz, eyverode

## Agradecimentos

- [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust), de Codealuxz: o app de onde vem o Spotinik. Tudo o mais que ele inclui está no [NOTICE.txt](NOTICE.txt).
- Fonte: [Geologica](https://github.com/googlefonts/geologica), sob a SIL Open Font License.
- Música do filme: “Voxel Revolution”, de [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), encurtada e mixada com efeitos sonoros.

## Star History

<a href="https://www.star-history.com/?repos=eyverode%2Fspotinik&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
 </picture>
</a>
