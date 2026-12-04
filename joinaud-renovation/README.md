# Site Joinaud Rénovation – première version de travail

Site vitrine de **Joinaud Rénovation** (marque « Rénovation JND »), SARL à Rosey (71).
Référence : cahier des charges partagé (Claude Docs).

## Contenu

```
site/
  index.html              page d'accueil (toutes les rubriques)
  mentions-legales.html   mentions légales + politique de confidentialité
  assets/css/style.css    charte orange #F66706 / noir
  assets/js/main.js       animations, composeur de projet, formulaire en 3 étapes, avant/après
  assets/img/             logo détouré (extrait du devis), favicons
  assets/fonts/           Montserrat + Inter hébergées localement (licence SIL OFL)
apercu.html               version tout-en-un pour la prévisualisation (générée)
build_apercu.py           script qui génère apercu.html à partir de site/
```

Pour tester en local : `cd site && python3 -m http.server`, puis ouvrir http://localhost:8000.

## Valeurs provisoires à remplacer

| Élément | Où | Valeur provisoire |
| --- | --- | --- |
| E-mail | index.html (contact, pied de page, données structurées), mentions-legales.html | contact@joinaud-renovation.fr, à confirmer selon le nom de domaine |
| Téléphone | index.html (bloc contact, barre mobile), mentions-legales.html | « Bientôt disponible ». Ajouter alors un bouton « Appeler » (`tel:`) |
| SIRET, n° de TVA | mentions-legales.html | « En cours d'attribution » |
| Assurance décennale / RC Pro | mentions-legales.html | « Références en cours de mise à jour » |
| Hébergeur, médiateur de la consommation | mentions-legales.html | À compléter |
| Photos de chantiers (avant/après) | index.html, section Avant / après | Photos d'illustration sous licence CC BY-SA 2.0 (Wikimedia Commons, crédits sur la page et dans les mentions légales). À remplacer par les photos des chantiers de Florent |
| Photo de Florent Joinaud | index.html, section À propos | Encadré « Photo à venir » |
| Avis Google | index.html, section Réalisations | Encadré d'attente |
| Nom de domaine | balises canonical et données structurées | joinaud-renovation.fr |
| Envoi du formulaire | assets/js/main.js (`TODO mise en ligne`) | Validation seule, aucun envoi réel |

Les valeurs provisoires des mentions légales sont surlignées en jaune (classe `.todo`).

## Règles éditoriales

- Ne citer aucune entreprise ou structure antérieure : uniquement « artisans depuis 2003 » (équipe de deux), « plus de 20 ans de métier ».
- Ne pas afficher « RGE » ni promettre MaPrimeRénov'/CEE tant que le label n'est pas obtenu.
- Ne jamais publier le nom ou l'adresse d'un client sans son accord écrit.
