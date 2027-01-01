# Contributing to Spotinik

Thanks for helping out! Bug reports, ideas, fixes and translations are all welcome.

## Issues and questions

- **Bugs, ideas and questions:** [open an issue](https://github.com/eyverode/spotinik/issues/new). For a bug, say what you did, what you expected and what happened, plus your version of Windows and of Spotinik.
- If something broke while you were listening, the end of `%APPDATA%\Spotinik\spotinik.log` helps. Read it first: take out song names, addresses and anything else you would rather keep.
- **Leave out** your Client ID, tokens and account name.
- **Vulnerabilities** do not go in an issue. Report them in private, as the [security policy](SECURITY.md) explains.
- English and Spanish are both fine.

Reports from **people with Bluetooth headphones, several sound cards or a very large library** are especially useful, also when everything works.

## Before you start on code

- For anything small (a bug, a typo, a translation), go ahead and open a pull request.
- For anything large (a new screen, a new effect, another system), open an issue first. That can save you work on something that might not fit.
- If the bug is also in [SpotiRust](https://github.com/Codealuxz/SpotiRust), where this app comes from, tell them too.

## Building and checking

You need stable Rust and, for the interface test, Node.js and Google Chrome. These have to pass:

```sh
cd audio-engine && cargo test --locked
cd ../app && cargo test --locked
cd .. && npm install --no-save --prefix test playwright-core
node test/ui.mjs
```

`test/ui.mjs` walks through every screen in both languages with a made-up account. It fails if it finds an error, or a text that was left in French. You don't need a Spotify account for it.

The interface lives in `app/ui`, in plain JavaScript, and is built into the program: after changing it, build again.

The website is written in `site/` and built into `docs/` with `node site/build.mjs`. After adding or updating a dependency, run `python tools/notice.py`: it rewrites `NOTICE.txt`, which travels with the program.

## Writing the change

- **Every text is written twice, side by side:** `L('English', 'Español')` in JavaScript and `l("English", "Español")` in Rust.
- **Playback goes through Spotify's own player.** Nothing that gets around its protection, saves songs or plays without Premium will be accepted.
- **No new data leaves the computer without being asked.** The title and artist of a song go to the lyrics and genre services that the README names. Anything else that talks to a server other than Spotify's stays off until the person turns it on.
- **The names `spotirust_*` and `spotirust.` stay as they are** in settings and in the plugin interface, so that existing plugins keep working.
- **Movement** respects "reduce motion".
- **Not accepted:** analytics, ads, automatic installs, or code and pictures without a license that allows them.

Many comments in the code are in French, from the original app. Translate the ones you touch.

## Pull requests

- **One pull request, one change.** A fix and an unrelated cleanup are two pull requests.
- **Title:** what changes for the person using it, for example "The next song no longer starts twice". The same goes for commit messages, in English.
- **Description:** what was wrong or missing, what changed, what you checked and what you could not check. Add "Fixes #13" when it closes an issue, and a picture before and after for anything you can see.
- If it changes what the README says, change `README.md`. The other eight languages follow it: change the ones you speak and say which are left.

## License

By contributing, you agree that your contribution is licensed under the project's [MIT](LICENSE) license. Add only pictures, sounds and fonts you may share, with their license and author.
