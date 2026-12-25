# Règles Auto Bcc pour Gmail™

[English](README.md)

Extension Chrome qui ajoute automatiquement des adresses en Cci dans Gmail, selon l'adresse
d'expédition. Par exemple : quand tu écris depuis `equipe@example.com`, Cci `archive@example.com`.

![L'éditeur de règles](store/screenshot-1-fr.png)

- Fonctionne avec les nouveaux messages, les réponses et les brouillons rouverts.
- Si « De » change en cours de rédaction, le Cci est ajouté ou retiré en conséquence.
- Une adresse déjà présente dans À, Cc ou Cci n'est pas ajoutée une seconde fois.
- Un Cci retiré à la main n'est pas remis, sauf si « De » change ou si le brouillon est rouvert.
- Si l'ajout échoue, un bandeau rouge le signale dans Gmail.
- Disponible en français, anglais, allemand, espagnol, italien et portugais (Brésil et Portugal).

Ni serveur, ni mesure d'audience, ni compte : voir la
[politique de confidentialité](PRIVACY.md#politique-de-confidentialité).

## Installer depuis les sources

1. Télécharger ou cloner ce dépôt.
2. Ouvrir `chrome://extensions` et activer le « Mode développeur ».
3. Cliquer sur « Charger l'extension non empaquetée » et choisir le dossier.
4. Recharger Gmail, puis cliquer sur l'icône de l'extension pour créer une première règle.

Les informations de développement sont dans le [README anglais](README.md#development).

## Licence

[MIT + BAL 1.0](LICENSE). La licence MIT permet l'usage, la copie, la modification, la distribution et
la vente, à condition de conserver l'avis de copyright et le texte de la licence.

**BAL 1.0 — Bonne Action License.** En échange, une seule chose est demandée, sur l'honneur : faire une
bonne action par jour. Cet engagement n'a aucune valeur juridique et ne restreint en rien la licence
MIT. L'idée vient de [Cyrille Gindre](https://github.com/Cyrille31/mots-croises-imposes).

Gmail est une marque de Google LLC. Ce projet n'est ni affilié à Google ni approuvé par Google.
