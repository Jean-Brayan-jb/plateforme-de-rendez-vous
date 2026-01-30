# 📘 Documentation Technique - Rendez-Vous Pro

## Table des matières
1. [Architecture générale](#architecture-générale)
2. [Système de calendrier](#système-de-calendrier)
3. [Gestion des réservations](#gestion-des-réservations)
4. [Stockage des données](#stockage-des-données)
5. [Animations et UX](#animations-et-ux)
6. [Accessibilité](#accessibilité)

---

## Architecture générale

### Structure MVC-like

Le projet suit une architecture organisée en couches :

```
Présentation (HTML)
    ↓
Style (CSS)
    ↓
Logique (JavaScript)
    ↓
Stockage (localStorage)
```

### Séparation des responsabilités

Chaque fichier JavaScript a une responsabilité claire :
- `navigation.js` : Gestion de la navigation et du menu mobile
- `animations.js` : Effets visuels et animations
- `services.js` : Affichage et gestion des services
- `booking.js` : Système complet de réservation
- `dashboard.js` : Interface d'administration

---

## Système de calendrier

### Principe de fonctionnement

Le calendrier est construit dynamiquement en JavaScript sans utiliser de bibliothèque externe.

#### 1. Génération du calendrier

```javascript
function updateCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Calculer le premier et dernier jour du mois
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    
    // Calculer le jour de la semaine du premier jour (0 = dimanche)
    const startingDayOfWeek = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    
    // Générer la grille de jours...
}
```

**Détails techniques :**
- Le calendrier utilise une grille CSS de 7 colonnes (une par jour)
- Les jours du mois précédent et suivant sont affichés pour compléter les semaines
- Chaque jour est un élément cliquable (sauf si désactivé)

#### 2. Gestion des disponibilités

```javascript
function hasAvailableSlots(date) {
    const dateStr = date.toISOString().split('T')[0];
    return availableSlots.some(slot => 
        slot.date === dateStr && slot.available
    );
}
```

**Logique :**
1. Vérifier si la date a des créneaux dans `availableSlots`
2. Vérifier si ces créneaux sont disponibles (`available: true`)
3. Désactiver visuellement les jours sans créneaux

#### 3. Sélection de date

```javascript
function selectDate(date, element) {
    // Retirer la sélection précédente
    document.querySelectorAll('.calendar-day').forEach(day => {
        day.classList.remove('selected');
    });
    
    // Appliquer la nouvelle sélection
    element.classList.add('selected');
    bookingState.selectedDate = date;
    
    // Charger les créneaux horaires
    displayTimeSlots(date);
}
```

**États visuels :**
- `.today` : Jour actuel (bordure colorée)
- `.selected` : Jour sélectionné (fond coloré)
- `.disabled` : Jour non disponible (grisé)
- `.other-month` : Jours du mois précédent/suivant

#### 4. Affichage des créneaux horaires

```javascript
function displayTimeSlots(date) {
    const dateStr = date.toISOString().split('T')[0];
    const slots = availableSlots.filter(slot => 
        slot.date === dateStr && slot.available
    );
    
    // Créer un élément pour chaque créneau
    slots.forEach(slot => {
        const timeSlot = document.createElement('div');
        timeSlot.className = 'time-slot';
        timeSlot.textContent = slot.time;
        // ...
    });
}
```

---

## Gestion des réservations

### Processus en 4 étapes

#### Étape 1 : Sélection du service

```javascript
function selectService(service, element) {
    // Mise à jour visuelle
    element.classList.add('selected');
    
    // Sauvegarde dans l'état global
    bookingState.selectedService = service;
    
    // Activation du bouton suivant
    document.getElementById('nextToDateBtn').disabled = false;
}
```

**Données stockées :**
```javascript
{
    id: 1,
    title: "Consultation",
    duration: 60,
    price: 80,
    icon: "💼"
}
```

#### Étape 2 : Date et heure

**Interactions :**
1. Sélection de la date dans le calendrier
2. Affichage des créneaux disponibles
3. Sélection d'un créneau
4. Validation et passage à l'étape suivante

#### Étape 3 : Informations client

**Validation du formulaire :**
```javascript
function validateClientForm() {
    const name = document.getElementById('clientName').value.trim();
    const email = document.getElementById('clientEmail').value.trim();
    const phone = document.getElementById('clientPhone').value.trim();
    
    // Vérifications
    if (!name || !email || !phone) {
        alert('Champs obligatoires manquants');
        return false;
    }
    
    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Email invalide');
        return false;
    }
    
    return true;
}
```

#### Étape 4 : Confirmation

**Création de la réservation :**
```javascript
function confirmBooking() {
    // Génération d'un ID unique
    const bookingId = 'RDV' + Date.now().toString(36).toUpperCase();
    
    // Création de l'objet réservation
    const booking = {
        id: bookingId,
        service: bookingState.selectedService,
        date: bookingState.selectedDate.toISOString().split('T')[0],
        time: bookingState.selectedTime,
        client: bookingState.clientInfo,
        status: 'upcoming',
        createdAt: new Date().toISOString()
    };
    
    // Sauvegarde
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    bookings.push(booking);
    localStorage.setItem('bookings', JSON.stringify(bookings));
    
    // Mise à jour des créneaux
    markSlotAsBooked(booking.date, booking.time);
}
```

### Navigation entre les étapes

```javascript
function goToStep(step) {
    // Masquer toutes les étapes
    document.querySelectorAll('.booking-step-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Afficher l'étape demandée
    document.getElementById(`step${step}`).classList.add('active');
    
    // Mettre à jour les indicateurs visuels
    updateStepIndicators(step);
    
    // Scroll vers le haut
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
```

---

## Stockage des données

### Structure localStorage

Trois collections principales sont stockées :

#### 1. Services (`services`)
```javascript
[
    {
        id: 1,
        title: "Consultation Initiale",
        description: "Description complète...",
        duration: 60,  // en minutes
        price: 80,     // en euros
        icon: "💼"
    },
    // ...
]
```

#### 2. Créneaux disponibles (`availableSlots`)
```javascript
[
    {
        id: "slot_1738281600000_09:00",
        date: "2026-02-15",        // Format ISO
        time: "09:00",             // Format HH:MM
        available: true            // true si non réservé
    },
    // ...
]
```

#### 3. Réservations (`bookings`)
```javascript
[
    {
        id: "RDV123ABC",
        service: {                 // Objet service complet
            id: 1,
            title: "...",
            // ...
        },
        date: "2026-02-15",
        time: "09:00",
        client: {
            name: "Jean Dupont",
            email: "jean@example.com",
            phone: "0123456789",
            message: "Message optionnel"
        },
        status: "upcoming",        // upcoming, today, past
        createdAt: "2026-01-30T10:00:00.000Z"
    },
    // ...
]
```

### Opérations CRUD

#### Créer
```javascript
const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
bookings.push(newBooking);
localStorage.setItem('bookings', JSON.stringify(bookings));
```

#### Lire
```javascript
const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
```

#### Mettre à jour
```javascript
const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
const index = bookings.findIndex(b => b.id === bookingId);
if (index !== -1) {
    bookings[index] = updatedBooking;
    localStorage.setItem('bookings', JSON.stringify(bookings));
}
```

#### Supprimer
```javascript
let bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
bookings = bookings.filter(b => b.id !== bookingId);
localStorage.setItem('bookings', JSON.stringify(bookings));
```

---

## Animations et UX

### Animations CSS

**Principe :** Utiliser `transform` et `opacity` pour des performances optimales.

```css
.feature-card {
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.feature-card:hover {
    transform: translateY(-5px);
    box-shadow: var(--shadow-lg);
}
```

### Animations JavaScript

**Intersection Observer pour les animations au scroll :**

```javascript
const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });

// Observer les éléments
document.querySelectorAll('.feature-card').forEach(card => {
    observer.observe(card);
});
```

### Feedback utilisateur

**États interactifs :**
- `:hover` : Changement visuel au survol
- `:focus` : Bordure colorée pour la navigation au clavier
- `:active` : Feedback lors du clic
- `.disabled` : État désactivé avec opacité réduite

---

## Accessibilité

### HTML sémantique

```html
<nav> pour la navigation
<main> pour le contenu principal
<section> pour les sections
<article> pour les contenus autonomes
<button> pour les actions
<a> pour les liens
```

### ARIA

```html
<button aria-label="Fermer le modal">×</button>
<nav aria-label="Navigation principale">
<input aria-required="true">
```

### Navigation au clavier

- `Tab` : Navigation entre les éléments interactifs
- `Enter` / `Space` : Activation des boutons
- `Escape` : Fermeture des modales

### Contraste des couleurs

Tous les textes respectent un ratio de contraste minimal de 4.5:1 (WCAG AA).

---

## Performance

### Optimisations appliquées

1. **CSS :**
   - Variables CSS pour réutilisation
   - Animations GPU-accelerated (`transform`, `opacity`)
   - Pas de bibliothèques CSS externes

2. **JavaScript :**
   - Délégation d'événements
   - Pas de bibliothèques lourdes
   - Code modulaire et léger

3. **Images :**
   - Utilisation d'icônes emoji (pas de fichiers images)
   - SVG inline pour les icônes

### Métriques

- **Poids total :** ~50 KB (HTML + CSS + JS)
- **Temps de chargement :** < 1s sur connexion rapide
- **Pas de dépendances externes**

---

## Tests et débogage

### Console du navigateur

```javascript
// Voir tous les rendez-vous
console.log(JSON.parse(localStorage.getItem('bookings')));

// Voir tous les créneaux
console.log(JSON.parse(localStorage.getItem('availableSlots')));

// Réinitialiser
localStorage.clear();
```

### Points de test

1. **Calendrier :**
   - Navigation entre les mois
   - Sélection de dates
   - Affichage des créneaux

2. **Réservation :**
   - Sélection de service
   - Validation du formulaire
   - Confirmation

3. **Dashboard :**
   - Affichage des statistiques
   - Filtrage des rendez-vous
   - Ajout de créneaux

---

## Améliorations futures

### Court terme
- [ ] Export PDF des rendez-vous
- [ ] Impression du calendrier
- [ ] Notifications browser

### Moyen terme
- [ ] Backend avec API REST
- [ ] Base de données réelle
- [ ] Authentification utilisateur
- [ ] Envoi d'emails

### Long terme
- [ ] Application mobile native
- [ ] Intégration Google Calendar
- [ ] Paiement en ligne
- [ ] Multi-utilisateurs

---

**Cette documentation technique est un guide complet pour comprendre et modifier le projet.**