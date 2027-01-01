<div align="center">
  <img src="docs/img/icon.png" alt="Spotinik" width="96">
  <h1>Spotinik</h1>
  <p><strong>あなたの Spotify のための、小さなプレーヤー。</strong></p>
  <p>Spotify Premium アカウントを再生する、Rust 製の無料 Windows アプリ。表示は英語で、ワンクリックでスペイン語に切り替えられます。</p>

  <p>
    <a href="https://github.com/eyverode/spotinik/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/spotinik?style=flat-square&color=ff4b1f" alt="最新リリース"></a>
    <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-333?style=flat-square" alt="Windows 10, 11">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/spotinik?style=flat-square&color=333" alt="MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/spotinik/">ウェブサイト</a> ·
    <a href="https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe">ダウンロード</a> ·
    <a href="#デモ">動画を見る</a> ·
    <a href="#機能">機能</a> ·
    <a href="#インストール">インストール</a> ·
    <a href="https://github.com/eyverode/spotinik/issues">Issues</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · 日本語 · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Spotinik：小さな衛星が地球を回り、ビープ音のたびに信号が通り抜けた文字が細くなる" width="100%">
</p>

## Spotinik を選ぶ理由

Spotinik は、Codealuxz による MIT ライセンスの [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust) をもとにしています。エンジンと大部分の仕事は作者のものです。このバージョンは英語とスペイン語に対応し、独自の見た目を持ち、同期を有効にしないかぎり、ログイン情報を Spotify 以外に渡しません。

| | SpotiRust 1.7.6 | Spotinik 1.0 |
| --- | --- | --- |
| 言語 | フランス語 | **英語またはスペイン語** |
| 端末間の同期 | 最初から有効、作者のサーバーを経由 | **有効にするまでオフ** |
| アップデート | 自動でダウンロードしてインストール | **好きなときに自分でダウンロード** |
| WebView2 の保護機能 | サイト分離と SmartScreen が無効 | **Windows の設定のまま** |

<sub>両方のコードを読んで比較、2026年12月。</sub>

## 目次

- [Spotinik を選ぶ理由](#spotinik-を選ぶ理由)
- [機能](#機能)
- [デモ](#デモ)
- [スクリーンショット](#スクリーンショット)
- [インストール](#インストール)
- [使い方](#使い方)
- [ソースからのビルド](#ソースからのビルド)
- [補足](#補足)
- [貢献](#貢献)
- [ライセンス](#ライセンス)
- [謝辞](#謝辞)
- [Star History](#star-history)

## 機能

- **サウンド：** 低音、リバーブ、エコー、8D、再生速度、最大12バンドのイコライザー。Rust 製のエンジンがその場で適用します。
- **歌詞：** 1行ずつ、曲の横にも全画面にも表示できます。
- **Rewind：** 過去の月を選ぶと、そのころ「いいね」した曲や追加した曲を再生します。
- **カラオケ：** 自分のパソコン上で曲から声を取り除きます。モデルは初回にダウンロードされます。
- **見た目：** アクセントカラーを選ぶか、ジャケットに任せられます。
- **ビープ：** 曲が変わるたびに、隅の衛星が音を出さずに信号を送ります。

## デモ

https://github.com/user-attachments/assets/0aee7219-296b-480a-a73a-392efabf8d07

<sub>24秒、英語音声。最初は消音なので、音を出してご覧ください。</sub>

## スクリーンショット

<table>
  <tr>
    <td colspan="2"><img src="docs/img/home-en.webp" alt="架空のライブラリを表示したホーム" width="100%"><br>架空のライブラリを表示したホーム</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/img/effects-en.webp" alt="エフェクト" width="100%"><br>エフェクト</td>
    <td width="50%" valign="top"><img src="docs/img/lyrics-en.webp" alt="歌詞" width="100%"><br>歌詞</td>
  </tr>
</table>

## インストール

1. [`spotinik-setup.exe`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe) をダウンロードして開きます。ポータブル版 [`spotinik.zip`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik.zip) もあります。
2. [Spotify](https://developer.spotify.com/dashboard) のダッシュボードで、Spotinik に表示されるアドレスを使って無料のアプリを作り、「Web API」と「Web Playback SDK」にチェックを入れます。
3. その Client ID を Spotinik に貼り付けます。
4. ブラウザーで Spotify のページからログインします。Spotinik がパスワードを見ることはありません。

プログラムは署名されていないため、Windows が発行元不明と表示することがあります。同じリリースの `SHA256SUMS.txt` でダウンロードを確認できます。

## 使い方

| 操作 | キー |
| --- | --- |
| 再生または一時停止 | `Space` |
| 前の曲または次の曲 | `Ctrl+←` `Ctrl+→` |
| 5秒戻るまたは進む | `←` `→` |
| 音量 | `Ctrl+↑` `Ctrl+↓` |
| 再生中の曲に「いいね」 | `Ctrl+L` |
| 何でも検索 | `Ctrl+K` |

設定で変更できます。言語も設定の **Language and colours** にあります。

## ソースからのビルド

Windows と安定版の Rust が必要です。架空のアカウントで両言語の全画面を確認するには、`node test/ui.mjs` を実行します。

```sh
git clone https://github.com/eyverode/spotinik.git
cd spotinik/app
cargo test
cargo build --release
```

## 補足

- Spotify Premium が必要です。また、Spotify はこうした個人用アプリを Client ID ごとに5人までに制限しています。
- Spotinik は Spotify が作成または推奨するものではありません。外部アプリの規則はいつでも変わる可能性があります。
- クロスフェードと Mix はオフです。[Spotify のポリシー](https://developer.spotify.com/policy) はアプリが曲を混ぜることを認めていないので、有効にする前に検討してください。
- 同期を有効にするか共有セッションに参加すると、SpotiRust の作者のサーバーを経由します。
- 歌詞とジャンルを探すため、各曲のタイトルとアーティスト名を LRCLIB、lyrics.ovh、NetEase Music、Deezer に送信します。
- ビルドとテストを行ったのは Windows 版だけです。オフライン再生用のダウンロードはありません。

## 貢献

バグ報告、アイデア、修正、翻訳を歓迎します。まず [CONTRIBUTING.md](CONTRIBUTING.md) をご覧ください。脆弱性は [SECURITY.md](SECURITY.md) の説明に従って非公開で報告してください。

## ライセンス

[MIT](LICENSE) © Codealuxz, eyverode

## 謝辞

- Codealuxz の [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust)：Spotinik のもとになったアプリ。その他の構成要素は [NOTICE.txt](NOTICE.txt) にあります。
- フォント：[Geologica](https://github.com/googlefonts/geologica)、SIL Open Font License。
- 動画の音楽：“Voxel Revolution”、[Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。短く編集し、効果音とミックスしました。

## Star History

<a href="https://www.star-history.com/?repos=eyverode%2Fspotinik&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
 </picture>
</a>
