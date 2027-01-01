# Sablier

Jeu de devinettes en trois manches pour deux équipes, à la manière des jeux de société du même genre. Chacun joue sur son téléphone, sans compte ni installation.

1. **Parler librement**, 2. **Un seul mot**, 3. **Mimer** : les mêmes cartes servent aux trois manches.

## Agents secrets

Le dossier `agents/` contient un deuxième jeu, à l'adresse `/agents/` du site : deux équipes, 25 mots, un assassin. Un maître-espion par équipe donne des indices d'un seul mot, les autres révèlent les cartes. Il réutilise les équipes (`partie.js`), le réseau (`reseau.js`) et le style du Sablier. Ses règles sont dans `agents/jeu.js`, ses mots dans `agents/mots.js`.

## Mettre en ligne

Le site est entièrement statique. Dans le dépôt : **Settings**, **Pages**, source **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.

## Fonctionnement

- `partie.js` : règles et état partagé. Il n'y a pas de serveur : chaque téléphone garde l'état complet et fusionne celui des autres.
- `reseau.js` : les messages sont chiffrés avec le code de partie et passent par des relais MQTT publics, listés dans `relais.js`. Ces relais sont gratuits et sans garantie ; un seul disponible suffit.
- `mots.js` : les cartes, une par entrée. Modifiable librement.
- `app.js`, `style.css` : l'affichage.

Bibliothèques incluses dans `lib/` : [MQTT.js](https://github.com/mqttjs/MQTT.js) et [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), licence MIT.

## Essayer en local

```sh
python3 -m http.server
```
