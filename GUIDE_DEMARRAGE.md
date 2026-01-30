# 🎯 Guide de démarrage rapide - Rendez-Vous Pro

## Comment utiliser ce projet ?

### Option 1 : Utilisation avec un serveur local (RECOMMANDÉ)

#### Avec Python :
```bash
cd chemin/vers/le/projet
python -m http.server 8000
```
Puis ouvrez : `http://localhost:8000`

#### Avec Node.js :
```bash
cd chemin/vers/le/projet
npx http-server
```
Puis ouvrez l'URL indiquée

#### Avec PHP :
```bash
cd chemin/vers/le/projet
php -S localhost:8000
```
Puis ouvrez : `http://localhost:8000`

### Option 2 : Ouverture directe dans le navigateur

Double-cliquez simplement sur `index.html` pour ouvrir le site dans votre navigateur par défaut.

⚠️ Note : Certaines fonctionnalités peuvent ne pas fonctionner correctement sans serveur local.

## 📍 Navigation dans le site

1. **Page d'accueil** (`index.html`) - Présentation générale
2. **Services** (`services.html`) - Catalogue des services
3. **Réserver** (`booking.html`) - Système de réservation complet
4. **Tableau de bord** (`dashboard.html`) - Gestion professionnelle

## 🎮 Test du site

### Pour tester en tant que client :

1. Allez sur la page **Services** ou **Réserver**
2. Sélectionnez un service
3. Choisissez une date dans le calendrier
4. Sélectionnez un créneau horaire
5. Remplissez le formulaire
6. Confirmez votre réservation

### Pour tester en tant que professionnel :

1. Allez sur le **Tableau de bord**
2. Consultez les statistiques
3. Visualisez les rendez-vous réservés
4. Ajoutez de nouveaux créneaux disponibles
5. Gérez vos disponibilités

## 💾 Données de test

Au premier lancement, le site génère automatiquement :
- 6 services prédéfinis
- Des créneaux disponibles pour les 30 prochains jours (9h-17h, lundi-vendredi)

Toutes les données sont stockées dans le **localStorage** de votre navigateur.

## 🔄 Réinitialiser les données

Pour recommencer à zéro :
1. Ouvrez la console du navigateur (F12)
2. Tapez : `localStorage.clear()`
3. Rechargez la page

## 📂 Structure des fichiers

```
rendez-vous-pro/
├── index.html              ← Page d'accueil
├── services.html           ← Liste des services
├── booking.html            ← Réservation
├── dashboard.html          ← Tableau de bord
├── css/
│   └── styles.css          ← Tous les styles
├── js/
│   ├── navigation.js       ← Navigation responsive
│   ├── animations.js       ← Animations visuelles
│   ├── services.js         ← Gestion des services
│   ├── booking.js          ← Système de réservation
│   └── dashboard.js        ← Tableau de bord
└── README.md               ← Documentation complète
```

## ✨ Fonctionnalités principales

### Calendrier interactif
- Navigation entre les mois
- Sélection de date visuelle
- Affichage des disponibilités en temps réel

### Système de réservation
- 4 étapes guidées
- Validation des formulaires
- Confirmation instantanée

### Tableau de bord
- Statistiques en direct
- Filtrage des rendez-vous
- Gestion des créneaux

## 🎨 Personnalisation

Les couleurs et styles peuvent être modifiés dans `css/styles.css` via les variables CSS :

```css
:root {
    --color-primary: #1a5f7a;      /* Couleur principale */
    --color-accent: #2ec4b6;       /* Couleur d'accent */
    /* ... */
}
```

## 🆘 Support

Si vous rencontrez des problèmes :
1. Vérifiez la console JavaScript (F12)
2. Assurez-vous que tous les fichiers sont présents
3. Essayez avec un serveur local
4. Consultez le README.md pour plus de détails

## 📝 Notes importantes

- **Compatibilité** : Testé sur Chrome, Firefox, Safari, Edge (versions récentes)
- **Données** : Stockées localement dans le navigateur (localStorage)
- **Responsive** : Optimisé pour desktop, tablette et mobile
- **Aucune dépendance** : Fonctionne sans bibliothèque externe

---

**Bon test ! 🚀**