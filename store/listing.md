# Chrome Web Store listing

Reference copy of what is entered in the developer dashboard. The name and the short description come
from `_locales/*/messages.json`. Build the ZIP with `scripts/package.sh`.

- **Category:** Workflow & Planning
- **Default language:** English
- **Homepage:** <https://github.com/bdo/auto-bcc-gmail-chrome-plugin>
- **Support:** <https://github.com/bdo/auto-bcc-gmail-chrome-plugin/issues>
- **Privacy policy:** <https://github.com/bdo/auto-bcc-gmail-chrome-plugin/blob/main/PRIVACY.md>
- **Images:** `icons/icon128.png`, `screenshot-*.png` (1280×800), `promo-440x280.png`,
  `marquee-1400x560.png`

## Description (English)

```
Adds Bcc addresses to your Gmail messages automatically, depending on the address you send from.

Create a rule once, for example "when I write from team@example.com, copy archive@example.com", and stop worrying about forgetting it.

HOW IT WORKS
• Works with new messages, replies and reopened drafts.
• Set one or more Bcc addresses for each From address, aliases included.
• Change the From address while writing: the Bcc is added or removed accordingly.
• You stay in control: the copy is visible in the message, and you can remove it before sending.
• No duplicates: an address already among the recipients is not added again.
• If an address cannot be added, a message tells you so.

GET STARTED
1. Click the extension's icon.
2. Enter a From address and the addresses to copy, then save.
3. Reload Gmail and write a message.

PRIVACY
No server, no analytics, no ads, no account. Your rules are saved in your browser and synced by Chrome if you turned sync on. The extension only runs on mail.google.com and does not read the subject or the body of your messages.

OPEN SOURCE
Free, under the MIT License, with one wish from the Bonne Action License: do one good deed a day.
https://github.com/bdo/auto-bcc-gmail-chrome-plugin

Gmail is a trademark of Google LLC. This extension is not affiliated with or endorsed by Google.
```

## Description (français)

```
Ajoute automatiquement des adresses en Cci à tes messages Gmail, selon l'adresse d'expédition.

Crée une règle une seule fois, par exemple « quand j'écris depuis equipe@example.com, copie archive@example.com », et ne crains plus de l'oublier.

FONCTIONNEMENT
• Nouveaux messages, réponses et brouillons rouverts.
• Une ou plusieurs adresses en Cci pour chaque adresse « De », alias compris.
• Si tu changes l'adresse « De » en cours de rédaction, le Cci est ajouté ou retiré en conséquence.
• Tu gardes la main : la copie est visible dans le message et tu peux la retirer avant l'envoi.
• Pas de doublon : une adresse déjà destinataire n'est pas ajoutée une seconde fois.
• Si l'ajout échoue, un message te prévient.

POUR COMMENCER
1. Clique sur l'icône de l'extension.
2. Saisis une adresse « De » et les adresses à mettre en copie, puis enregistre.
3. Recharge Gmail et écris un message.

CONFIDENTIALITÉ
Ni serveur, ni mesure d'audience, ni publicité, ni compte. Tes règles sont enregistrées dans ton navigateur et synchronisées par Chrome si tu as activé la synchronisation. L'extension ne fonctionne que sur mail.google.com et ne lit ni l'objet ni le corps de tes messages.

OPEN SOURCE
Gratuite, sous licence MIT, avec un vœu de la Bonne Action License : faire une bonne action par jour.
https://github.com/bdo/auto-bcc-gmail-chrome-plugin

Gmail est une marque de Google LLC. Cette extension n'est ni affiliée à Google ni approuvée par Google.
```

## Promotional videos

The store only accepts YouTube links, one per language. Upload `video/promo-en.mp4` and
`video/promo-fr.mp4` to YouTube (public or unlisted), then paste each link in the listing.

| | English | Français |
|---|---|---|
| Title | Auto Bcc Rules for Gmail™ – never forget a Bcc again | Règles Auto Bcc pour Gmail™ – n'oublie plus jamais un Cci |
| Description | Chrome extension that adds Bcc addresses automatically, based on the address you send from. Free and open source: https://github.com/bdo/auto-bcc-gmail-chrome-plugin | Extension Chrome qui ajoute les adresses en Cci automatiquement, selon l'adresse d'expédition. Gratuite et open source : https://github.com/bdo/auto-bcc-gmail-chrome-plugin |

To change them, edit `video/video.html` and run `node store/video/render.js en` (or `fr`). The music is
synthesized by `video/music.py`, so there are no third-party rights.

## Privacy practices

**Single purpose**

```
Automatically add Bcc addresses to the messages the user writes in Gmail, based on the From address and on rules the user defines.
```

**`storage` justification**

```
Saves the rules the user creates (a From address and the Bcc addresses to add) so that they are kept between sessions and synced across the user's own browsers by Chrome.
```

**Host permission justification (`https://mail.google.com/*`)**

```
The content script must run in Gmail to read the From address and the recipients of the message being written, and to add the Bcc addresses to it. The extension runs on no other site and sends nothing to any server.
```

**Remote code:** No, I am not using remote code. All the code is in the package.

**Data collected:** none. Rules stay in Chrome storage and nothing is sent to the developer or to a third party.
