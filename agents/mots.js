// Les mots de la grille : un seul mot, 10 lettres au plus, de préférence à plusieurs sens.
// Ajoute ou retire des mots librement, séparés par des espaces.
export const MOTS = `
Aigle Aiguille Aile Aimant Air Alliance Ampoule Ananas Ancre Ange Anneau Antenne Araignée Arbre Arc Arche Argent Argile Armoire Artichaut
As Asile Atlas Atout Autruche Avocat Bague Baguette Baie Balai Balance Baleine Balle Ballon Banane Banc Bande Banque Bar Barbe
Barrage Barre Bateau Bâton Batterie Bec Berger Béton Beurre Bijou Billet Biscuit Blé Bleu Bloc Bœuf Boîte Bombe Bonbon Bonnet
Botte Bouche Boucherie Bouchon Boucle Bougie Boule Bourse Bouteille Bouton Boxe Branche Bras Brique Brosse Bureau But Câble Cabane Cabinet
Cactus Cadre Café Cafard Caisse Calcul Calendrier Camembert Camion Canapé Canard Canon Cap Capitale Car Carotte Carreau Carte Carton Cascade
Casque Casserole Cavalier Ceinture Cellule Cercle Cerise Cerveau Chaîne Chaise Champ Champagne Champignon Chance Chandelle Charbon Charge Charme Chasse Château
Chaussure Chauve Chef Chemise Chêne Cheval Cheveu Chèvre Chien Chocolat Chou Chute Cible Ciel Cigarette Cinéma Cirque Ciseaux Citron Classe
Clé Cloche Clou Club Cochon Code Cœur Coffre Col Colle Collier Colonne Comète Concert Coq Coquille Corde Corne Coton Couche
Couleur Coupe Courant Couronne Course Court Couteau Crabe Crâne Crapaud Cravate Crayon Crème Cristal Crochet Croix Cuisine Cycle Cygne Dame
Danse Dauphin Dé Dent Désert Diable Diamant Dinosaure Disque Docteur Doigt Dragon Drapeau Droit Eau Échecs Échelle Éclair École Écran
Écureuil Égalité Église Éléphant Élève Encre Enfer Enveloppe Épée Épine Éponge Équipe Escalier Espace Espion Essence Étoile Étude Éventail Face
Facteur Fantôme Farine Fer Ferme Feu Feuille Ficelle Figure Fil Filet Flamme Flèche Fleur Flûte Foin Fond Forêt Formule Fort
Foudre Four Fourchette Fourmi Foyer Fraise Français Frein Frite Fromage Front Fruit Fuite Fumée Fusée Gant Garage Gâteau Gaz Géant
Gendarme Génie Genou Girafe Glace Gomme Gorille Goutte Grain Graine Grenade Grenouille Grève Grille Grippe Grue Guerre Guitare Hamster Haricot
Herbe Hérisson Héros Hiver Homard Hôpital Horloge Hôtel Huile Huître Idole Île Image Impôt Jambe Jardin Jet Jeu Jongleur
Jour Journal Juge Jumelles Jungle Jupe Jus Kangourou Kiwi Laine Lait Lame Lampe Langue Lapin Laser Lentille Lettre Levure Lézard
Licorne Lien Ligne Lion Lit Livre Loi Loup Loupe Lune Lunettes Machine Magasin Main Maïs Maître Manche Manège Marche
Mariage Marine Marque Marron Marteau Masque Massage Mât Matelas Melon Membre Mémoire Menu Mer Météo Mètre Meuble Miel Mine Minute
Miroir Mode Montre Mort Mouche Moule Moulin Mousse Moustache Mouton Mur Musée Musique Mystère Nain Navet Neige Nez Ninja Nœud
Noix Note Nuage Nuit Numéro Œil Œuf Oignon Oiseau Olive Ombre Once Ongle Opéra Opération Or Orange Orchestre Ordre Oreille
Orgue Os Ours Page Paille Pain Palais Palme Palmier Panda Panier Panneau Papier Papillon Parachute Parc Parfum Passe Pâte Patron
Paume Pêche Peigne Peinture Pelle Pendule Perle Phare Phoque Photo Piano Pièce Pied Pierre Pieuvre Pigeon Pile Pilote Pince Pinceau
Pingouin Pion Pique Pirate Piscine Piste Plage Plan Planche Planète Plante Plat Plateau Plomb Plongeur Pluie Plume Poche Poêle Poids
Point Poire Poison Poisson Police Pomme Pompe Pompier Pont Port Porte Poste Poubelle Pouce Poudre Poulet Poumon Poupée Prince Prise
Prison Prune Puce Puits Pyramide Quartier Queue Quille Radio Raisin Rame Raquette Rat Rayon Règle Reine Religion Requin Réseau Ressort
Restaurant Rêve Réveil Ride Rideau Robe Robot Roi Ronde Rose Roue Rouge Rouleau Route Ruban Ruche Rugby Sable Sac Salade
Sang Sapin Satellite Sauce Saut Sauvage Savon Scène Scie Science Sel Serpent Serveur Short Siège Sirène Ski Soldat Solution Sommet
Son Sorcière Sortie Souris Squelette Station Statue Sucre Tableau Tache Taille Talon Tambour Tapis Tasse Taupe Téléphone Temple Temps Tennis
Tente Terre Tête Théâtre Ticket Tigre Timbre Tire Titre Toile Toit Tomate Tombe Tonneau Tortue Touche Tour Tournée Trait Trèfle
Trésor Tresse Trompette Trou Tube Tuile Tunnel Uniforme Vache Vague Vaisseau Valise Vampire Vase Vent Ver Verre Veste Viande Violon
Virus Vis Visage Voile Vol Volant Volcan Voleur Zèbre Zéro
`.split(/\s+/).filter(Boolean);
