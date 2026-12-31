// Les cartes. Ajoute ou retire des lignes librement : une carte par entrée, séparées par « | ».
const lire = t => t.split('|').map(m => m.trim()).filter(Boolean);

export const PERSOS = lire(`
Napoléon Bonaparte|Cléopâtre|Jules César|Jeanne d'Arc|Louis XIV|Marie-Antoinette|Léonard de Vinci|Albert Einstein|Marie Curie|Christophe Colomb|
Charlemagne|Vercingétorix|Molière|Victor Hugo|Mozart|Beethoven|Vincent van Gogh|Pablo Picasso|Salvador Dalí|Frida Kahlo|
Charlie Chaplin|Marilyn Monroe|Elvis Presley|Michael Jackson|Freddie Mercury|John Lennon|Bob Marley|Édith Piaf|Charles Aznavour|Johnny Hallyday|
Jacques Brel|Serge Gainsbourg|Claude François|Dalida|Céline Dion|Mylène Farmer|Jean-Jacques Goldman|Stromae|Aya Nakamura|Orelsan|
Angèle|Daft Punk|David Guetta|Beyoncé|Rihanna|Lady Gaga|Madonna|Taylor Swift|Eminem|Shakira|
Zinédine Zidane|Kylian Mbappé|Lionel Messi|Cristiano Ronaldo|Diego Maradona|Pelé|Antoine Dupont|Teddy Riner|Tony Parker|Michael Jordan|
Usain Bolt|Rafael Nadal|Serena Williams|Mohamed Ali|Mike Tyson|Léon Marchand|Lance Armstrong|Michael Schumacher|Didier Deschamps|Éric Cantona|
Louis de Funès|Jean-Paul Belmondo|Alain Delon|Gérard Depardieu|Omar Sy|Jean Dujardin|Jamel Debbouze|Gad Elmaleh|Florence Foresti|Coluche|
Leonardo DiCaprio|Brad Pitt|Tom Cruise|Arnold Schwarzenegger|Sylvester Stallone|Bruce Lee|Jackie Chan|Will Smith|Julia Roberts|Angelina Jolie|
Alfred Hitchcock|Steven Spielberg|Walt Disney|Agatha Christie|Neil Armstrong|Thomas Pesquet|Commandant Cousteau|Gustave Eiffel|Louis Pasteur|Charles Darwin|
Steve Jobs|Elon Musk|Mark Zuckerberg|Bill Gates|Barack Obama|Nelson Mandela|Gandhi|Charles de Gaulle|Jacques Chirac|Élisabeth II|
Coco Chanel|Karl Lagerfeld|Philippe Etchebest|Cyril Lignac|Nabilla|Squeezie|Cyprien|Nikos Aliagas|Évelyne Dhéliat|Stéphane Bern|
Astérix|Obélix|Idéfix|Tintin|Capitaine Haddock|Milou|Lucky Luke|Gaston Lagaffe|Les Schtroumpfs|Titeuf|
Blanche-Neige|Cendrillon|La Petite Sirène|Aladdin|Le Roi lion|La Reine des neiges|Peter Pan|Capitaine Crochet|Pinocchio|Bambi|
Mickey Mouse|Donald Duck|Winnie l'ourson|Shrek|Buzz l'Éclair|Nemo|Les Minions|Bob l'éponge|Homer Simpson|Scooby-Doo|
Harry Potter|Hermione Granger|Voldemort|Dumbledore|Gandalf|Gollum|Dark Vador|Maître Yoda|Chewbacca|R2-D2|
Batman|Superman|Spider-Man|Wonder Woman|Hulk|Iron Man|Le Joker|Catwoman|Captain America|Black Panther|
James Bond|Indiana Jones|Terminator|Rocky Balboa|Forrest Gump|Jack Sparrow|E.T.|King Kong|Godzilla|Dracula|
Frankenstein|Sherlock Holmes|Arsène Lupin|D'Artagnan|Zorro|Robin des Bois|Tarzan|Quasimodo|Le Petit Prince|Cyrano de Bergerac|
Mario|Luigi|Pikachu|Sonic|Lara Croft|Pac-Man|Son Goku|Naruto|Luffy|Totoro|
Barbie|Le Père Noël|La fée Clochette|Le Petit Chaperon rouge|Le Chat botté|Le Petit Poucet|Barbe bleue|La Belle au bois dormant|Mary Poppins|Alice au pays des merveilles|
Oui-Oui|Casimir|Peppa Pig|Dora l'exploratrice|Maya l'abeille|Inspecteur Gadget|Albator|OSS 117|Brice de Nice|Amélie Poulain|
Zeus|Hercule|Ulysse|Méduse|Le Minotaure|Toutânkhamon|Le roi Arthur|Merlin l'Enchanteur|Le Yéti|La Joconde
`);

export const MOTS = lire(`
Parapluie|Brosse à dents|Tondeuse à gazon|Machine à café|Aspirateur|Tire-bouchon|Grille-pain|Télécommande|Sèche-cheveux|Rouge à lèvres|
Trottinette|Parachute|Montgolfière|Sous-marin|Hélicoptère|Tracteur|Ambulance|Camping-car|Téléphérique|Fusée|
Boomerang|Trampoline|Toboggan|Balançoire|Cerf-volant|Yo-yo|Peluche|Puzzle|Baby-foot|Fléchettes|
Guitare électrique|Batterie|Accordéon|Cornemuse|Triangle|Harmonica|Trompette|Violon|Piano à queue|Tambourin|
Papier toilette|Coton-tige|Déodorant|Fil dentaire|Rasoir|Baignoire|Balance|Réveil|Oreiller|Hamac|
Échelle|Marteau-piqueur|Tronçonneuse|Perceuse|Arrosoir|Brouette|Extincteur|Cadenas|Boussole|Jumelles|
Menottes|Couronne|Baguette magique|Épée|Bouclier|Trésor|Sablier|Boîte aux lettres|Feu rouge|Parcmètre|
Chaussette|Cravate|Nœud papillon|Maillot de bain|Talons aiguilles|Tongs|Moufles|Perruque|Lunettes de soleil|Ceinture|
Kangourou|Girafe|Pingouin|Paresseux|Caméléon|Hippopotame|Autruche|Dauphin|Pieuvre|Requin|
Escargot|Hérisson|Écureuil|Chauve-souris|Flamant rose|Crocodile|Gorille|Moustique|Ver de terre|Homard|
Dinosaure|Licorne|Dragon|Sirène|Vampire|Fantôme|Zombie|Extraterrestre|Loup-garou|Sorcière|
Dentiste|Pompier|Plombier|Boulanger|Coiffeur|Chirurgien|Facteur|Serveur|Astronaute|Magicien|
Mannequin|Photographe|Bûcheron|Pêcheur|Juge|Détective|Espion|Clown|Cascadeur|Chef d'orchestre|
Maître-nageur|Hôtesse de l'air|Chauffeur de taxi|Baby-sitter|Arbitre|Sumo|Torero|Ninja|Pirate|Cow-boy|
Tour Eiffel|Statue de la Liberté|Pyramide|Grande Muraille de Chine|Tour de Pise|Mont Saint-Michel|Château de Versailles|Disneyland|Las Vegas|Pôle Nord|
Supermarché|Aéroport|Prison|Cimetière|Phare|Igloo|Cirque|Casino|Discothèque|Ascenseur|
Raclette|Croissant|Barbe à papa|Pizza|Sushi|Kebab|Crêpe|Fondue|Choucroute|Ratatouille|
Œuf à la coque|Spaghetti|Hamburger|Huître|Chewing-gum|Popcorn|Glaçon|Champagne|Bûche de Noël|Galette des rois|
Ananas|Avocat|Artichaut|Noix de coco|Pastèque|Piment|Champignon|Citrouille|Oignon|Banane|
Karaoké|Saut à l'élastique|Escalade|Ski nautique|Pétanque|Bowling|Boxe|Escrime|Haltérophilie|Natation synchronisée|
Patinage artistique|Tir à l'arc|Plongeon|Surf|Yoga|Tango|Breakdance|French cancan|Danse des canards|Moonwalk|
Mariage|Enterrement de vie de garçon|Accouchement|Anniversaire|Déménagement|Gueule de bois|Coup de foudre|Selfie|Embouteillage|Poisson d'avril|
Coup de soleil|Hoquet|Ronflement|Éternuement|Chatouilles|Bâillement|Crampe|Somnambule|Vertige|Tatouage|
Tremblement de terre|Tornade|Avalanche|Arc-en-ciel|Éclipse|Volcan|Bonhomme de neige|Feu d'artifice|Château de sable|Pleine lune|
Cache-cache|Pierre-feuille-ciseaux|Chaises musicales|Jeu d'échecs|Monopoly|Poker|Roulette russe|Bras de fer|Saute-mouton|Bataille de polochons|
Contrôle technique|Permis de conduire|Carte bleue|Télétravail|Mot de passe|Impôts|Grasse matinée|Régime|Auto-stop|Photo de classe
`);

// PERSOS d'abord, MOTS ensuite : une carte est désignée par son rang dans TOUT.
export const TOUT = [...PERSOS, ...MOTS];
export const PAQUETS = {
  mix: { nom: 'Mélange', de: 0, a: TOUT.length },
  persos: { nom: 'Personnalités', de: 0, a: PERSOS.length },
  mots: { nom: 'Objets et scènes', de: PERSOS.length, a: TOUT.length },
};
