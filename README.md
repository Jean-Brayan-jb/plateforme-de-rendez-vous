# Rendez-Vous Pro - Plateforme de Gestion de Rendez-vous

## 📋 Description

**Rendez-Vous Pro** est une plateforme web moderne et professionnelle de gestion de rendez-vous conçue pour les travailleurs indépendants. Elle permet aux professionnels de présenter leurs services, gérer leurs disponibilités, et à leurs clients de réserver des rendez-vous en ligne de manière simple et intuitive.

## ✨ Caractéristiques principales

### Pour les clients :
- **Page d'accueil professionnelle** avec présentation claire des fonctionnalités
- **Catalogue de services** avec détails (durée, prix, description)
- **Calendrier interactif** pour visualiser les disponibilités en temps réel
- **Processus de réservation en 4 étapes** guidé et intuitif
- **Confirmation immédiate** avec récapitulatif détaillé
- **Design responsive** adapté à tous les appareils

### Pour les professionnels :
- **Tableau de bord complet** avec statistiques en temps réel
- **Gestion des rendez-vous** avec filtres et recherche
- **Gestion des disponibilités** avec ajout/suppression de créneaux
- **Vue détaillée** de chaque rendez-vous
- **Interface professionnelle** et facile à utiliser

## 🎨 Design & UX

Le site adopte une esthétique **premium moderne** avec :
- Typographie distinctive (Playfair Display + Source Sans Pro)
- Palette de couleurs sophistiquée (bleus et verts professionnels)
- Animations subtiles et élégantes
- Hiérarchie visuelle claire
- Excellent contraste pour l'accessibilité
- Responsive design pour tous les écrans

## 🛠️ Technologies utilisées

- **HTML5** sémantique
- **CSS3** moderne (Flexbox, Grid, Variables CSS, Animations)
- **JavaScript vanilla** (ES6+)
- **localStorage** pour la persistance des données

**Aucune dépendance externe** - Le projet fonctionne sans framework ni bibliothèque.

## 📁 Structure du projet

```
rendez-vous-pro/
│
├── index.html              # Page d'accueil
├── services.html           # Page des services
├── booking.html            # Page de réservation
├── dashboard.html          # Tableau de bord professionnel
│
├── css/
│   └── styles.css          # Styles CSS complets
│
├── js/
│   ├── navigation.js       # Gestion de la navigation
│   ├── animations.js       # Animations de la page d'accueil
│   ├── services.js         # Affichage des services
│   ├── booking.js          # Système de réservation et calendrier
│   └── dashboard.js        # Gestion du tableau de bord
│
└── README.md               # Documentation
```

## 🚀 Installation et utilisation

### Prérequis
- Un navigateur web moderne (Chrome, Firefox, Safari, Edge)
- Un serveur web local (optionnel mais recommandé)

### Installation

1. **Téléchargez ou clonez le projet**

2. **Ouvrez avec un serveur local** (recommandé) :
   ```bash
   # Avec Python 3
   python -m http.server 8000
   
   # Avec Node.js et http-server
   npx http-server
   
   # Avec PHP
   php -S localhost:8000
   ```

3. **Accédez au site** :
   Ouvrez votre navigateur à `http://localhost:8000`

### Utilisation directe
Vous pouvez également ouvrir directement `index.html` dans votre navigateur, mais l'utilisation d'un serveur local est recommandée pour éviter les problèmes de CORS.

## 📖 Fonctionnement détaillé

### 1. Système de calendrier

Le calendrier interactif est construit entièrement en JavaScript vanilla et offre :

- **Génération dynamique** des jours du mois
- **Navigation** entre les mois (précédent/suivant)
- **Affichage des disponibilités** en temps réel
- **Sélection de date** avec feedback visuel
- **Marquage du jour actuel**
- **Désactivation des dates passées** et sans disponibilité

**Fonctionnement technique :**
```javascript
// Le calendrier utilise l'API Date de JavaScript
const currentDate = new Date();

// Génération des jours en tenant compte du premier jour du mois
const firstDay = new Date(year, month, 1);
const daysInMonth = new Date(year, month + 1, 0).getDate();

// Vérification des créneaux disponibles
function hasAvailableSlots(date) {
    const dateStr = date.toISOString().split('T')[0];
    return availableSlots.some(slot => 
        slot.date === dateStr && slot.available
    );
}
```

### 2. Gestion des réservations

Le processus de réservation est structuré en 4 étapes :

**Étape 1 : Sélection du service**
- Affichage de tous les services disponibles
- Sélection visuelle avec feedback

**Étape 2 : Choix de la date et de l'heure**
- Calendrier interactif
- Liste des créneaux horaires disponibles pour la date sélectionnée
- Validation des sélections

**Étape 3 : Informations client**
- Formulaire avec validation
- Récapitulatif de la réservation
- Acceptation des conditions

**Étape 4 : Confirmation**
- Génération d'un numéro de réservation unique
- Affichage des détails complets
- Sauvegarde dans localStorage

**Stockage des données :**
```javascript
const booking = {
    id: 'RDV' + Date.now().toString(36).toUpperCase(),
    service: selectedService,
    date: selectedDate,
    time: selectedTime,
    client: clientInfo,
    status: 'upcoming',
    createdAt: new Date().toISOString()
};

// Sauvegarde dans localStorage
localStorage.setItem('bookings', JSON.stringify(bookings));
```

### 3. Tableau de bord professionnel

Le dashboard offre une vue complète de l'activité :

**Statistiques en temps réel :**
- Total des rendez-vous
- Rendez-vous à venir
- Rendez-vous du jour
- Créneaux disponibles

**Gestion des rendez-vous :**
- Liste complète avec filtres (tous, à venir, aujourd'hui, passés)
- Vue détaillée de chaque rendez-vous
- Suppression de rendez-vous

**Gestion des disponibilités :**
- Liste des créneaux disponibles groupés par date
- Ajout de nouveaux créneaux avec configuration :
  - Date
  - Heure de début et de fin
  - Durée des créneaux (30, 45, 60, 90, 120 minutes)
- Suppression de créneaux

### 4. Système de données

Toutes les données sont stockées dans **localStorage** :

**Structure des données :**

```javascript
// Services
[
    {
        id: 1,
        title: "Consultation Initiale",
        description: "...",
        duration: 60,
        price: 80,
        icon: "💼"
    },
    // ...
]

// Créneaux disponibles
[
    {
        id: "slot_123456_09:00",
        date: "2026-02-15",
        time: "09:00",
        available: true
    },
    // ...
]

// Réservations
[
    {
        id: "RDV123ABC",
        service: {...},
        date: "2026-02-15",
        time: "09:00",
        client: {
            name: "...",
            email: "...",
            phone: "...",
            message: "..."
        },
        status: "upcoming",
        createdAt: "2026-01-30T10:00:00.000Z"
    },
    // ...
]
```

## 🎯 Bonnes pratiques implémentées

### Accessibilité (a11y)
- HTML sémantique (`<nav>`, `<section>`, `<article>`, etc.)
- Labels pour tous les champs de formulaire
- Attributs ARIA appropriés
- Contraste de couleurs conforme aux normes WCAG
- Navigation au clavier possible

### Performance
- CSS optimisé avec variables pour réutilisation
- Animations CSS performantes (transform, opacity)
- Pas de bibliothèques lourdes
- Code JavaScript modulaire et efficace

### Responsive Design
- Design mobile-first
- Breakpoints adaptés (1024px, 768px, 480px)
- Navigation hamburger sur mobile
- Grids et flexbox adaptatifs

### Code Quality
- Code JavaScript commenté et structuré
- Fonctions réutilisables
- Séparation des préoccupations
- Nommage cohérent et explicite

## 🔧 Personnalisation

### Modifier les couleurs

Éditez les variables CSS dans `css/styles.css` :

```css
:root {
    --color-primary: #1a5f7a;
    --color-secondary: #159a9f;
    --color-accent: #2ec4b6;
    /* ... */
}
```

### Modifier les services

Éditez le tableau `servicesData` dans `js/services.js` :

```javascript
const servicesData = [
    {
        id: 1,
        title: 'Votre service',
        description: 'Description...',
        duration: 60,
        price: 80,
        icon: '💼'
    },
    // Ajoutez vos services
];
```

### Modifier les créneaux par défaut

La fonction `generateDefaultSlots()` dans `js/booking.js` génère automatiquement des créneaux. Modifiez-la selon vos besoins :

```javascript
// Horaires de travail
const times = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];

// Jours travaillés (0 = dimanche, 6 = samedi)
if (date.getDay() === 0 || date.getDay() === 6) continue;
```

## 📱 Captures d'écran des fonctionnalités

### Page d'accueil
- Hero section avec appel à l'action
- Présentation des fonctionnalités
- Design moderne et épuré

### Page des services
- Grille de services avec icônes
- Informations détaillées (durée, prix)
- Boutons de réservation directs

### Calendrier de réservation
- Vue mensuelle interactive
- Sélection de date visuelle
- Liste des créneaux horaires disponibles

### Tableau de bord
- Statistiques en temps réel
- Gestion complète des rendez-vous
- Interface professionnelle

## 🐛 Résolution de problèmes

### Les données ne persistent pas
- Vérifiez que localStorage est activé dans votre navigateur
- Vérifiez la console JavaScript pour les erreurs
- Essayez de vider le cache et localStorage

### Le calendrier ne s'affiche pas correctement
- Vérifiez que JavaScript est activé
- Assurez-vous que tous les fichiers JS sont chargés
- Consultez la console pour les erreurs

### Le design ne s'affiche pas correctement
- Vérifiez que le fichier CSS est bien chargé
- Testez dans un autre navigateur
- Vérifiez la compatibilité de votre navigateur

## 🚀 Évolutions possibles

### Backend
- Connexion à une vraie base de données (MySQL, MongoDB)
- API REST pour la gestion des données
- Authentification utilisateur
- Envoi d'emails de confirmation

### Fonctionnalités
- Système de notifications push
- Rappels automatiques par email/SMS
- Paiement en ligne
- Gestion de plusieurs professionnels
- Synchronisation avec Google Calendar
- Export des données (PDF, CSV)
- Système de commentaires et avis
- Chat en direct

### Technique
- Progressive Web App (PWA)
- Mode hors ligne
- Tests unitaires et d'intégration
- Optimisation SEO
- Internationalisation (i18n)

## 📄 Licence

Ce projet est un projet de démonstration à usage éducatif.

## 👨‍💻 Auteur

Créé avec passion pour démontrer les capacités du développement web moderne sans framework.

## 🙏 Remerciements

- Google Fonts pour les typographies
- La communauté web pour les bonnes pratiques
- Les utilisateurs pour leurs retours

---

**Note :** Ce projet utilise exclusivement HTML, CSS et JavaScript vanilla. Aucune bibliothèque externe n'est requise, ce qui le rend léger, rapide et facile à comprendre pour l'apprentissage.