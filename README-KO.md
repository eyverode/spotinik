<div align="center">
  <img src="docs/img/icon.png" alt="Spotinik" width="96">
  <h1>Spotinik</h1>
  <p><strong>당신의 Spotify를 위한 작은 플레이어.</strong></p>
  <p>Spotify Premium 계정을 재생하는 무료 Windows 앱으로, Rust로 만들었습니다. 기본은 영어이고 클릭 한 번으로 스페인어로 바꿀 수 있습니다.</p>

  <p>
    <a href="https://github.com/eyverode/spotinik/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/spotinik?style=flat-square&color=ff4b1f" alt="최신 릴리스"></a>
    <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-333?style=flat-square" alt="Windows 10, 11">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/spotinik?style=flat-square&color=333" alt="MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/spotinik/">웹사이트</a> ·
    <a href="https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe">다운로드</a> ·
    <a href="#데모">영상 보기</a> ·
    <a href="#기능">기능</a> ·
    <a href="#설치">설치</a> ·
    <a href="https://github.com/eyverode/spotinik/issues">이슈</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · 한국어 · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Spotinik: 작은 위성이 지구를 돌고, 신호음이 울릴 때마다 신호가 지나가는 이름의 글자가 가늘어집니다" width="100%">
</p>

## 왜 Spotinik인가

Spotinik은 Codealuxz가 MIT 라이선스로 공개한 [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust)를 바탕으로 합니다. 엔진과 대부분의 작업은 원작자의 것입니다. 이 버전은 영어와 스페인어를 지원하고, 고유한 모습을 갖추었으며, 동기화를 켜지 않는 한 로그인 정보를 Spotify에만 전달합니다.

| | SpotiRust 1.7.6 | Spotinik 1.0 |
| --- | --- | --- |
| 언어 | 프랑스어 | **영어 또는 스페인어** |
| 기기 간 동기화 | 처음부터 켜져 있고 제작자의 서버를 거침 | **직접 켜기 전까지 꺼짐** |
| 업데이트 | 스스로 내려받아 설치 | **원할 때 직접 내려받기** |
| WebView2 보호 기능 | 사이트 격리와 SmartScreen 꺼짐 | **Windows 설정 그대로** |

<sub>두 앱의 코드를 읽고 비교, 2026년 12월.</sub>

## 목차

- [왜 Spotinik인가](#왜-spotinik인가)
- [기능](#기능)
- [데모](#데모)
- [스크린샷](#스크린샷)
- [설치](#설치)
- [사용법](#사용법)
- [소스에서 빌드](#소스에서-빌드)
- [참고](#참고)
- [기여](#기여)
- [라이선스](#라이선스)
- [감사의 말](#감사의-말)
- [Star History](#star-history)

## 기능

- **사운드:** 저음, 리버브, 에코, 8D, 속도, 최대 12밴드 이퀄라이저를 Rust로 만든 엔진이 실시간으로 적용합니다.
- **가사:** 한 줄씩, 노래 옆이나 전체 화면으로 보여 줍니다.
- **Rewind:** 지난 어느 달을 고르면 그때 좋아했거나 추가한 곡을 재생합니다.
- **노래방:** 내 컴퓨터에서 노래의 목소리를 없앱니다. 모델은 처음 사용할 때 내려받습니다.
- **나만의 모습:** 강조 색을 고르거나 앨범 표지에 맡기세요.
- **신호:** 노래가 바뀔 때마다 구석의 위성이 소리 없이 신호를 보냅니다.

## 데모

https://github.com/user-attachments/assets/0aee7219-296b-480a-a73a-392efabf8d07

<sub>24초, 영어 음성. 처음에는 음소거 상태이니 소리를 켜세요.</sub>

## 스크린샷

<table>
  <tr>
    <td colspan="2"><img src="docs/img/home-en.webp" alt="가상의 라이브러리가 있는 홈" width="100%"><br>가상의 라이브러리가 있는 홈</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/img/effects-en.webp" alt="효과" width="100%"><br>효과</td>
    <td width="50%" valign="top"><img src="docs/img/lyrics-en.webp" alt="가사" width="100%"><br>가사</td>
  </tr>
</table>

## 설치

1. [`spotinik-setup.exe`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe) 파일을 내려받아 엽니다. 휴대용 버전 [`spotinik.zip`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik.zip)도 있습니다.
2. [Spotify](https://developer.spotify.com/dashboard) 대시보드에서 Spotinik이 보여 주는 주소로 무료 앱을 만들고 “Web API”와 “Web Playback SDK”를 선택합니다.
3. 그 앱의 Client ID를 Spotinik에 붙여 넣습니다.
4. 브라우저의 Spotify 페이지에서 로그인합니다. Spotinik은 비밀번호를 볼 수 없습니다.

프로그램에 서명이 없어 Windows가 게시자를 알 수 없다고 표시할 수 있습니다. 같은 릴리스의 `SHA256SUMS.txt`로 다운로드를 확인할 수 있습니다.

## 사용법

| 동작 | 키 |
| --- | --- |
| 재생 또는 일시 정지 | `Space` |
| 이전 곡 또는 다음 곡 | `Ctrl+←` `Ctrl+→` |
| 5초 뒤로 또는 앞으로 | `←` `→` |
| 음량 | `Ctrl+↑` `Ctrl+↓` |
| 현재 곡에 좋아요 | `Ctrl+L` |
| 무엇이든 검색 | `Ctrl+K` |

설정에서 바꿀 수 있습니다. 언어도 설정의 **Language and colours**에 있습니다.

## 소스에서 빌드

Windows와 안정 버전의 Rust가 필요합니다. 가상의 계정으로 두 언어의 모든 화면을 살펴보려면 `node test/ui.mjs`를 실행하세요.

```sh
git clone https://github.com/eyverode/spotinik.git
cd spotinik/app
cargo test
cargo build --release
```

## 참고

- Spotify Premium이 필요합니다. Spotify는 이런 개인용 앱을 Client ID마다 다섯 명으로 제한합니다.
- Spotinik은 Spotify가 만들거나 보증하지 않습니다. Spotify는 외부 앱에 대한 규칙을 언제든 바꿀 수 있습니다.
- 크로스페이드와 Mix는 꺼져 있습니다. [Spotify 정책](https://developer.spotify.com/policy)은 앱이 노래를 섞는 것을 허용하지 않으니 켜기 전에 생각해 보세요.
- 동기화를 켜거나 공유 세션에 참여하면 SpotiRust 제작자의 서버를 거칩니다.
- 가사와 장르를 찾기 위해 각 곡의 제목과 아티스트를 LRCLIB, lyrics.ovh, NetEase Music, Deezer로 보냅니다.
- Windows 버전만 빌드하고 시험했습니다. 오프라인으로 듣기 위한 다운로드는 없습니다.

## 기여

버그 신고, 아이디어, 수정, 번역을 환영합니다. [CONTRIBUTING.md](CONTRIBUTING.md)부터 읽어 주세요. 취약점은 [SECURITY.md](SECURITY.md)의 설명에 따라 비공개로 알려 주세요.

## 라이선스

[MIT](LICENSE) © Codealuxz, eyverode

## 감사의 말

- Codealuxz의 [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust): Spotinik의 바탕이 된 앱입니다. 그 밖에 포함된 모든 것은 [NOTICE.txt](NOTICE.txt)에 있습니다.
- 글꼴: [Geologica](https://github.com/googlefonts/geologica), SIL Open Font License.
- 영상 음악: “Voxel Revolution”, [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). 길이를 줄이고 효과음과 섞었습니다.

## Star History

<a href="https://www.star-history.com/?repos=eyverode%2Fspotinik&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
 </picture>
</a>
