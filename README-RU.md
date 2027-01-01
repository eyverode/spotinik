<div align="center">
  <img src="docs/img/icon.png" alt="Spotinik" width="96">
  <h1>Spotinik</h1>
  <p><strong>Маленький плеер для вашего Spotify.</strong></p>
  <p>Бесплатное приложение для Windows, которое играет музыку из вашего Spotify Premium. Написано на Rust. На английском, испанский включается одним щелчком.</p>

  <p>
    <a href="https://github.com/eyverode/spotinik/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/spotinik?style=flat-square&color=ff4b1f" alt="Последняя версия"></a>
    <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-333?style=flat-square" alt="Windows 10, 11">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/spotinik?style=flat-square&color=333" alt="MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/spotinik/">Сайт</a> ·
    <a href="https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe">Скачать</a> ·
    <a href="#демо">Посмотреть фильм</a> ·
    <a href="#возможности">Возможности</a> ·
    <a href="#установка">Установка</a> ·
    <a href="https://github.com/eyverode/spotinik/issues">Задачи</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · Русский</sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Spotinik: маленький спутник облетает Землю, и с каждым сигналом буквы названия становятся тонкими, когда через них проходит волна" width="100%">
</p>

## Почему Spotinik

Spotinik основан на [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust) автора Codealuxz, лицензия MIT. Движок и большая часть работы принадлежат ему. Эта версия говорит по-английски и по-испански, выглядит по-своему и передаёт данные входа только Spotify, если вы не включите синхронизацию.

| | SpotiRust 1.7.6 | Spotinik 1.0 |
| --- | --- | --- |
| Язык | Французский | **Английский или испанский** |
| Синхронизация между устройствами | Включена сразу, через сервер автора | **Выключена, пока вы её не включите** |
| Обновления | Скачивает и ставит сам | **Вы скачиваете их, когда хотите** |
| Защита WebView2 | Изоляция сайтов и SmartScreen отключены | **Как настроено в Windows** |

<sub>Сравнение по исходному коду обоих приложений, декабрь 2026 года.</sub>

## Содержание

- [Почему Spotinik](#почему-spotinik)
- [Возможности](#возможности)
- [Демо](#демо)
- [Скриншоты](#скриншоты)
- [Установка](#установка)
- [Использование](#использование)
- [Сборка из исходного кода](#сборка-из-исходного-кода)
- [Примечания](#примечания)
- [Участие](#участие)
- [Лицензия](#лицензия)
- [Благодарности](#благодарности)
- [Star History](#star-history)

## Возможности

- **Звук:** бас, реверберация, эхо, 8D, скорость и эквалайзер до двенадцати полос. Их на лету применяет движок на Rust.
- **Тексты песен:** строка за строкой, рядом с песней или на весь экран.
- **Rewind:** выберите месяц из прошлого и слушайте то, что вам тогда понравилось или что вы добавили.
- **Караоке:** убирает голос из песни прямо на вашем компьютере. Модель скачивается при первом включении.
- **Ваш стиль:** выберите цвет акцента или доверьте выбор обложке.
- **Сигнал:** спутник в углу беззвучно подаёт сигнал при каждой смене песни.

## Демо

https://github.com/user-attachments/assets/0aee7219-296b-480a-a73a-392efabf8d07

<sub>24 секунды, на английском. Видео начинается без звука: включите его.</sub>

## Скриншоты

<table>
  <tr>
    <td colspan="2"><img src="docs/img/home-en.webp" alt="Главная с вымышленной библиотекой" width="100%"><br>Главная с вымышленной библиотекой</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/img/effects-en.webp" alt="Эффекты" width="100%"><br>Эффекты</td>
    <td width="50%" valign="top"><img src="docs/img/lyrics-en.webp" alt="Текст песни" width="100%"><br>Текст песни</td>
  </tr>
</table>

## Установка

1. Скачайте [`spotinik-setup.exe`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik-setup.exe) и откройте его. Есть и портативная версия, [`spotinik.zip`](https://github.com/eyverode/spotinik/releases/latest/download/spotinik.zip).
2. Создайте бесплатное приложение в панели [Spotify](https://developer.spotify.com/dashboard) с адресом, который покажет Spotinik, и отметьте «Web API» и «Web Playback SDK».
3. Вставьте его Client ID в Spotinik.
4. Войдите на странице Spotify в своём браузере. Spotinik никогда не видит ваш пароль.

Программа не подписана, поэтому Windows может сообщить, что издатель неизвестен. Файл `SHA256SUMS.txt` в том же релизе поможет проверить загрузку.

## Использование

| Действие | Клавиши |
| --- | --- |
| Воспроизведение или пауза | `Space` |
| Предыдущая или следующая песня | `Ctrl+←` `Ctrl+→` |
| Назад или вперёд на 5 секунд | `←` `→` |
| Громкость | `Ctrl+↑` `Ctrl+↓` |
| Поставить лайк песне | `Ctrl+L` |
| Найти что угодно | `Ctrl+K` |

Их можно изменить в настройках. Там же, в разделе **Language and colours**, выбирается язык.

## Сборка из исходного кода

Нужен стабильный Rust на Windows. Чтобы пройти все экраны на двух языках с вымышленной учётной записью, запустите `node test/ui.mjs`.

```sh
git clone https://github.com/eyverode/spotinik.git
cd spotinik/app
cargo test
cargo build --release
```

## Примечания

- Нужен Spotify Premium. Кроме того, Spotify ограничивает такие личные приложения пятью людьми на один Client ID.
- Spotinik не создан и не одобрен Spotify. Компания может в любой момент изменить правила для сторонних приложений.
- Кроссфейд и Mix выключены. [Правила Spotify](https://developer.spotify.com/policy) не разрешают приложениям смешивать песни: подумайте об этом, прежде чем включать.
- Если включить синхронизацию или войти в общий сеанс, данные пойдут через сервер автора SpotiRust.
- Чтобы найти тексты и жанры, приложение отправляет название и исполнителя каждой песни в LRCLIB, lyrics.ovh, NetEase Music и Deezer.
- Собрана и проверена только версия для Windows. Скачать песни для прослушивания без сети нельзя.

## Участие

Ошибки, идеи, исправления и переводы приветствуются: начните с [CONTRIBUTING.md](CONTRIBUTING.md). Об уязвимостях сообщайте конфиденциально, как описано в [SECURITY.md](SECURITY.md).

## Лицензия

[MIT](LICENSE) © Codealuxz, eyverode

## Благодарности

- [SpotiRust 1.7.6](https://github.com/Codealuxz/SpotiRust) автора Codealuxz: приложение, из которого вырос Spotinik. Всё остальное, что в него входит, указано в [NOTICE.txt](NOTICE.txt).
- Шрифт: [Geologica](https://github.com/googlefonts/geologica), лицензия SIL Open Font License.
- Музыка в фильме: «Voxel Revolution», [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), сокращена и сведена со звуковыми эффектами.

## Star History

<a href="https://www.star-history.com/?repos=eyverode%2Fspotinik&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/spotinik&type=date&legend=bottom-right" />
 </picture>
</a>
