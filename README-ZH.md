<div align="center">
  <img src="docs/img/icon.png" alt="Spotinik" width="96">
  <h1>Spotinik</h1>
  <p><strong>为你的 Spotify 准备的小巧播放器。</strong></p>
  <p>一款免费的 Windows 应用，用来播放你的 Spotify Premium 账户，用 Rust 编写。默认英文，一键切换西班牙文。</p>

  <p>
    <a href="https://github.com/eyverode/spotinik/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/spotinik?style=flat-square&color=ff4b1f" alt="最新版本"></a>
    <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-333?style=flat-square" alt="Windows 10, 11">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/spotinik?style=flat-square&color=333" alt="MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/spotinik/">网站</a> ·
    <a href="https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe">下载</a> ·
    <a href="#演示">观看短片</a> ·
    <a href="#功能">功能</a> ·
    <a href="#安装">安装</a> ·
    <a href="https://github.com/eyverode/spotinik/issues">问题反馈</a>
  </p>

  <p><sub><a href="README.md">English</a> · 简体中文 · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Spotinik：一颗小卫星环绕地球，每次发出哔声，信号穿过的字母就会变细" width="100%">
</p>

## 为什么选择 Spotinik

Spotinik 基于 Codealuxz 以 MIT 许可证发布的 [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust)。引擎和大部分工作都出自原作者。这个版本支持英文和西班牙文，有自己的外观，除非你开启同步，否则登录信息只会交给 Spotify。

| | SpotiRust 1.7.6 | Spotinik 1.0 |
| --- | --- | --- |
| 语言 | 法文 | **英文或西班牙文** |
| 设备间同步 | 默认开启，经由作者的服务器 | **默认关闭，由你开启** |
| 更新 | 自动下载并安装 | **由你决定何时下载** |
| WebView2 保护功能 | 关闭了网站隔离和 SmartScreen | **保持 Windows 的设置** |

<sub>通过阅读两者的代码比较，2026 年 12 月。</sub>

## 目录

- [为什么选择 Spotinik](#为什么选择-spotinik)
- [功能](#功能)
- [演示](#演示)
- [截图](#截图)
- [安装](#安装)
- [使用方法](#使用方法)
- [从源码构建](#从源码构建)
- [说明](#说明)
- [参与贡献](#参与贡献)
- [许可证](#许可证)
- [致谢](#致谢)
- [Star History](#star-history)

## 功能

- **声音：** 低音、混响、回声、8D、速度，以及最多十二段的均衡器，由 Rust 编写的引擎实时处理。
- **歌词：** 逐行显示，可放在歌曲旁边，也可全屏。
- **Rewind：** 选择过去的某个月，播放你当时喜欢或添加的歌曲。
- **卡拉 OK：** 在你自己的电脑上去除歌曲中的人声。模型在首次使用时下载。
- **你的外观：** 选择强调色，或交给封面决定。
- **哔声：** 每次换歌时，角落里的卫星都会无声地发出信号。

## 演示

https://github.com/user-attachments/assets/0aee7219-296b-480a-a73a-392efabf8d07

<sub>时长 24 秒，英语配音。默认静音播放，请打开声音。</sub>

## 截图

<table>
  <tr>
    <td colspan="2"><img src="docs/img/home-en.webp" alt="首页，使用虚构的音乐库" width="100%"><br>首页，使用虚构的音乐库</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/img/effects-en.webp" alt="效果" width="100%"><br>效果</td>
    <td width="50%" valign="top"><img src="docs/img/lyrics-en.webp" alt="歌词" width="100%"><br>歌词</td>
  </tr>
</table>

## 安装

1. 下载并打开 [`spotinik-setup.exe`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe)。也有便携版 [`spotinik.zip`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik.zip)。
2. 在 [Spotify](https://developer.spotify.com/dashboard) 控制台创建一个免费应用，填入 Spotinik 显示的地址，并勾选“Web API”和“Web Playback SDK”。
3. 把它的 Client ID 粘贴到 Spotinik。
4. 在浏览器中的 Spotify 页面登录。Spotinik 永远看不到你的密码。

程序没有签名，Windows 可能会提示发布者未知。同一版本中的 `SHA256SUMS.txt` 可用来校验下载的文件。

## 使用方法

| 操作 | 按键 |
| --- | --- |
| 播放或暂停 | `Space` |
| 上一首或下一首 | `Ctrl+←` `Ctrl+→` |
| 后退或前进 5 秒 | `←` `→` |
| 音量 | `Ctrl+↑` `Ctrl+↓` |
| 喜欢当前歌曲 | `Ctrl+L` |
| 搜索任何内容 | `Ctrl+K` |

你可以在设置中修改这些按键。语言也在设置的 **Language and colours** 中。

## 从源码构建

需要 Windows 和稳定版 Rust。运行 `node test/ui.mjs`，可用虚构账户检查两种语言的所有界面。

```sh
git clone https://github.com/eyverode/spotinik.git
cd spotinik/app
cargo test
cargo build --release
```

## 说明

- 需要 Spotify Premium。Spotify 还规定，这类个人应用每个 Client ID 最多五人使用。
- Spotinik 并非由 Spotify 制作或认可。Spotify 可能随时更改对外部应用的规定。
- 交叉淡化和 Mix 默认关闭。[Spotify 的政策](https://developer.spotify.com/policy)不允许应用混合歌曲，开启前请考虑清楚。
- 如果你开启同步或加入共享会话，数据会经过 SpotiRust 作者的服务器。
- 为了查找歌词和流派，它会把每首歌的标题和歌手发送给 LRCLIB、lyrics.ovh、网易云音乐和 Deezer。
- 只构建并测试了 Windows 版本。不支持下载歌曲离线收听。

## 参与贡献

欢迎反馈错误、提出想法、提交修复和翻译，请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。安全漏洞请按 [SECURITY.md](SECURITY.md) 的说明私下报告。

## 许可证

[MIT](LICENSE) © Codealuxz, eyverode

## 致谢

- Codealuxz 的 [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust)：Spotinik 的来源。其余包含的内容见 [NOTICE.txt](NOTICE.txt)。
- 字体：[Geologica](https://github.com/googlefonts/geologica)，采用 SIL Open Font License。
- 短片音乐：“Voxel Revolution”，[Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，经剪短并混入音效。

## Star History

<a href="https://www.star-history.com/?repos=eyverode%2Fspotinik&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
 </picture>
</a>
