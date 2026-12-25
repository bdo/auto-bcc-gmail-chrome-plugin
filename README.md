# Auto Bcc Rules for Gmail™

[Français](README.fr.md)

A Chrome extension that adds Bcc addresses in Gmail automatically, depending on the address you send
from. For example: when you write from `team@example.com`, Bcc `archive@example.com`.

![The rules editor](store/screenshot-1-en.png)

- Works with new messages, replies and reopened drafts.
- If you change the From address while writing, the Bcc is added or removed accordingly.
- An address already in To, Cc or Bcc is not added twice.
- A Bcc you remove by hand is not added back, unless you change From or reopen the draft.
- If an address cannot be added, a red banner tells you so in Gmail.
- Available in English, French, German, Spanish, Italian and Portuguese (Brazil and Portugal).

No server, no analytics, no account: see the [privacy policy](PRIVACY.md).

## Install from source

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on “Developer mode”.
3. Click “Load unpacked” and choose the folder.
4. Reload Gmail, then click the extension's icon to create your first rule.

## Development

There are no dependencies. You need Node.js 22 or later for the tests.

- `node --test` runs the tests.
- `scripts/package.sh` builds the Chrome Web Store ZIP in `dist/`.
- `src/rules.js` holds the rules and address parsing, `src/options.*` the rules editor.
- `src/content.js` is the Gmail integration. Selectors that depend on Gmail's page are grouped in
  `SELECTORS`: check them first if a Gmail update breaks the extension.
- `store/` holds the Chrome Web Store listing and the promotional videos
  ([English](store/video/promo-en.mp4), [French](store/video/promo-fr.mp4)).

To add a language, copy `_locales/en/messages.json` to `_locales/<code>/` and translate the `message`
fields. The tests check that nothing is missing.

Bug reports and pull requests are welcome. Please leave real email addresses out of them.

## License

[MIT + BAL 1.0](LICENSE). The MIT License lets you use, copy, modify, distribute and sell this software
as long as you keep the copyright notice and the license text.

**BAL 1.0, the *Bonne Action License* (Good Deed License),** asks for one thing in return, on your
honour: do one good deed a day. It has no legal value and does not restrict the MIT License in any way.
The idea comes from [Cyrille Gindre](https://github.com/Cyrille31/mots-croises-imposes).

Gmail is a trademark of Google LLC. This project is not affiliated with or endorsed by Google.
