/**
 * Booking.js
 * Gère le processus de réservation complet avec calendrier interactif
 */

// État global de la réservation
let bookingState = {
    currentStep: 1,
    selectedService: null,
    selectedDate: null,
    selectedTime: null,
    clientInfo: {}
};

// Données des créneaux disponibles (simulation)
let availableSlots = [];

document.addEventListener('DOMContentLoaded', function() {
    
    // Charger les services depuis le localStorage
    const services = JSON.parse(localStorage.getItem('services') || '[]');
    
    // Charger les créneaux disponibles depuis le localStorage
    loadAvailableSlots();
    
    // Initialiser la page
    initBookingPage(services);
    
    /**
     * Initialiser la page de réservation
     */
    function initBookingPage(services) {
        // Afficher les services disponibles
        displayServiceOptions(services);
        
        // Initialiser le calendrier
        initCalendar();
        
        // Configurer les boutons de navigation
        setupNavigationButtons();
        
        // Configurer le formulaire client
        setupClientForm();
        
        // Vérifier s'il y a un service pré-sélectionné dans l'URL
        const urlParams = new URLSearchParams(window.location.search);
        const serviceId = urlParams.get('service');
        if (serviceId) {
            selectServiceById(parseInt(serviceId));
        }
    }
    
    /**
     * Charger les créneaux disponibles depuis localStorage
     */
    function loadAvailableSlots() {
        const stored = localStorage.getItem('availableSlots');
        if (stored) {
            availableSlots = JSON.parse(stored);
        } else {
            // Générer des créneaux par défaut pour les 30 prochains jours
            generateDefaultSlots();
        }
    }
    
    /**
     * Générer des créneaux par défaut
     */
    function generateDefaultSlots() {
        const today = new Date();
        availableSlots = [];
        
        // Générer des créneaux pour les 30 prochains jours (sauf week-ends)
        for (let i = 1; i <= 30; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            
            // Ignorer les week-ends
            if (date.getDay() === 0 || date.getDay() === 6) continue;
            
            // Créneaux de 9h à 17h
            const times = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
            times.forEach(time => {
                availableSlots.push({
                    id: `slot_${date.getTime()}_${time}`,
                    date: date.toISOString().split('T')[0],
                    time: time,
                    available: true
                });
            });
        }
        
        localStorage.setItem('availableSlots', JSON.stringify(availableSlots));
    }
    
    /**
     * Afficher les options de service
     */
    function displayServiceOptions(services) {
        const container = document.getElementById('serviceSelection');
        if (!container) return;
        
        container.innerHTML = '';
        
        services.forEach(service => {
            const option = document.createElement('div');
            option.className = 'service-option';
            option.dataset.serviceId = service.id;
            
            option.innerHTML = `
                <div class="service-option-icon">${service.icon}</div>
                <h3 class="service-option-title">${service.title}</h3>
                <div class="service-option-meta">
                    <span>${service.duration} min</span>
                    <span>${service.price} €</span>
                </div>
            `;
            
            option.addEventListener('click', function() {
                selectService(service, this);
            });
            
            container.appendChild(option);
        });
    }
    
    /**
     * Sélectionner un service
     */
    function selectService(service, element) {
        // Retirer la sélection précédente
        document.querySelectorAll('.service-option').forEach(opt => {
            opt.classList.remove('selected');
        });
        
        // Sélectionner le nouveau
        element.classList.add('selected');
        bookingState.selectedService = service;
        
        // Activer le bouton suivant
        document.getElementById('nextToDateBtn').disabled = false;
    }
    
    /**
     * Sélectionner un service par ID (pour pré-sélection via URL)
     */
    function selectServiceById(serviceId) {
        const services = JSON.parse(localStorage.getItem('services') || '[]');
        const service = services.find(s => s.id === serviceId);
        if (service) {
            const element = document.querySelector(`[data-service-id="${serviceId}"]`);
            if (element) {
                selectService(service, element);
            }
        }
    }
    
    /**
     * Initialiser le calendrier
     */
    let currentDate = new Date();
    
    function initCalendar() {
        updateCalendar();
        
        // Navigation du calendrier
        document.getElementById('prevMonth').addEventListener('click', function() {
            currentDate.setMonth(currentDate.getMonth() - 1);
            updateCalendar();
        });
        
        document.getElementById('nextMonth').addEventListener('click', function() {
            currentDate.setMonth(currentDate.getMonth() + 1);
            updateCalendar();
        });
    }
    
    /**
     * Mettre à jour l'affichage du calendrier
     */
    function updateCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        // Mettre à jour le titre
        const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
                           'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
        document.getElementById('currentMonth').textContent = `${monthNames[month]} ${year}`;
        
        // Générer les jours
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Lundi = 0
        
        const calendarDays = document.getElementById('calendarDays');
        calendarDays.innerHTML = '';
        
        // Jours du mois précédent
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        for (let i = startingDayOfWeek - 1; i >= 0; i--) {
            const day = createDayElement(prevMonthLastDay - i, true, false);
            calendarDays.appendChild(day);
        }
        
        // Jours du mois courant
        const today = new Date();
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(year, month, i);
            const isToday = date.toDateString() === today.toDateString();
            const isDisabled = date < today || !hasAvailableSlots(date);
            const day = createDayElement(i, false, isDisabled, isToday, date);
            calendarDays.appendChild(day);
        }
        
        // Jours du mois suivant pour compléter la grille
        const remainingDays = 42 - (startingDayOfWeek + daysInMonth);
        for (let i = 1; i <= remainingDays; i++) {
            const day = createDayElement(i, true, false);
            calendarDays.appendChild(day);
        }
    }
    
    /**
     * Créer un élément jour
     */
    function createDayElement(dayNumber, isOtherMonth, isDisabled, isToday = false, date = null) {
        const day = document.createElement('div');
        day.className = 'calendar-day';
        day.textContent = dayNumber;
        
        if (isOtherMonth) {
            day.classList.add('other-month');
        }
        if (isDisabled) {
            day.classList.add('disabled');
        }
        if (isToday) {
            day.classList.add('today');
        }
        
        if (!isOtherMonth && !isDisabled && date) {
            day.addEventListener('click', function() {
                selectDate(date, this);
            });
        }
        
        return day;
    }
    
    /**
     * Vérifier si une date a des créneaux disponibles
     */
    function hasAvailableSlots(date) {
        const dateStr = date.toISOString().split('T')[0];
        return availableSlots.some(slot => slot.date === dateStr && slot.available);
    }
    
    /**
     * Sélectionner une date
     */
    function selectDate(date, element) {
        // Retirer la sélection précédente
        document.querySelectorAll('.calendar-day').forEach(day => {
            day.classList.remove('selected');
        });
        
        // Sélectionner le nouveau
        element.classList.add('selected');
        bookingState.selectedDate = date;
        
        // Afficher les créneaux horaires pour cette date
        displayTimeSlots(date);
    }
    
    /**
     * Afficher les créneaux horaires pour une date
     */
    function displayTimeSlots(date) {
        const dateStr = date.toISOString().split('T')[0];
        const slots = availableSlots.filter(slot => slot.date === dateStr && slot.available);
        
        const container = document.getElementById('timeSlots');
        const title = document.getElementById('timeSlotsTitle');
        
        // Formater la date pour l'affichage
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        title.textContent = date.toLocaleDateString('fr-FR', options);
        
        container.innerHTML = '';
        
        if (slots.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--color-text-tertiary); padding: var(--spacing-xl);">Aucun créneau disponible pour cette date</p>';
            return;
        }
        
        slots.forEach(slot => {
            const timeSlot = document.createElement('div');
            timeSlot.className = 'time-slot';
            timeSlot.textContent = slot.time;
            timeSlot.dataset.slotId = slot.id;
            
            timeSlot.addEventListener('click', function() {
                selectTimeSlot(slot, this);
            });
            
            container.appendChild(timeSlot);
        });
    }
    
    /**
     * Sélectionner un créneau horaire
     */
    function selectTimeSlot(slot, element) {
        // Retirer la sélection précédente
        document.querySelectorAll('.time-slot').forEach(ts => {
            ts.classList.remove('selected');
        });
        
        // Sélectionner le nouveau
        element.classList.add('selected');
        bookingState.selectedTime = slot.time;
        
        // Activer le bouton suivant
        document.getElementById('nextToInfoBtn').disabled = false;
    }
    
    /**
     * Configurer les boutons de navigation
     */
    function setupNavigationButtons() {
        // Étape 1 -> 2
        document.getElementById('nextToDateBtn').addEventListener('click', function() {
            if (bookingState.selectedService) {
                goToStep(2);
            }
        });
        
        // Étape 2 -> 1
        document.getElementById('backToServiceBtn').addEventListener('click', function() {
            goToStep(1);
        });
        
        // Étape 2 -> 3
        document.getElementById('nextToInfoBtn').addEventListener('click', function() {
            if (bookingState.selectedDate && bookingState.selectedTime) {
                goToStep(3);
                displaySummary();
            }
        });
        
        // Étape 3 -> 2
        document.getElementById('backToDateBtn').addEventListener('click', function() {
            goToStep(2);
        });
        
        // Confirmation finale
        document.getElementById('confirmBookingBtn').addEventListener('click', function() {
            if (validateClientForm()) {
                confirmBooking();
            }
        });
        
        // Nouveau rendez-vous
        document.getElementById('newBookingBtn').addEventListener('click', function() {
            resetBooking();
            goToStep(1);
        });
    }
    
    /**
     * Aller à une étape spécifique
     */
    function goToStep(step) {
        // Cacher toutes les étapes
        document.querySelectorAll('.booking-step-content').forEach(content => {
            content.classList.remove('active');
        });
        
        // Afficher l'étape demandée
        document.getElementById(`step${step}`).classList.add('active');
        
        // Mettre à jour les indicateurs d'étape
        document.querySelectorAll('.step').forEach(stepEl => {
            stepEl.classList.remove('active');
        });
        document.querySelector(`[data-step="${step}"]`).classList.add('active');
        
        // Mettre à jour l'état
        bookingState.currentStep = step;
        
        // Scroll vers le haut
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    /**
     * Afficher le récapitulatif
     */
    function displaySummary() {
        const service = bookingState.selectedService;
        const date = bookingState.selectedDate;
        const time = bookingState.selectedTime;
        
        // Formater la date
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const formattedDate = date.toLocaleDateString('fr-FR', options);
        
        document.getElementById('summaryService').textContent = service.title;
        document.getElementById('summaryDate').textContent = formattedDate;
        document.getElementById('summaryTime').textContent = time;
        document.getElementById('summaryDuration').textContent = `${service.duration} minutes`;
        document.getElementById('summaryPrice').textContent = `${service.price} €`;
    }
    
    /**
     * Configurer le formulaire client
     */
    function setupClientForm() {
        const form = document.getElementById('clientForm');
        
        // Empêcher la soumission par défaut
        form.addEventListener('submit', function(e) {
            e.preventDefault();
        });
    }
    
    /**
     * Valider le formulaire client
     */
    function validateClientForm() {
        const name = document.getElementById('clientName').value.trim();
        const email = document.getElementById('clientEmail').value.trim();
        const phone = document.getElementById('clientPhone').value.trim();
        const acceptTerms = document.getElementById('acceptTerms').checked;
        
        if (!name || !email || !phone) {
            alert('Veuillez remplir tous les champs obligatoires.');
            return false;
        }
        
        // Validation email simple
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Veuillez entrer une adresse email valide.');
            return false;
        }
        
        if (!acceptTerms) {
            alert('Veuillez accepter les conditions d\'utilisation.');
            return false;
        }
        
        // Stocker les informations
        bookingState.clientInfo = {
            name,
            email,
            phone,
            message: document.getElementById('clientMessage').value.trim()
        };
        
        return true;
    }
    
    /**
     * Confirmer la réservation
     */
    function confirmBooking() {
        // Générer un ID unique pour la réservation
        const bookingId = 'RDV' + Date.now().toString(36).toUpperCase();
        
        // Créer l'objet de réservation
        const booking = {
            id: bookingId,
            service: bookingState.selectedService,
            date: bookingState.selectedDate.toISOString().split('T')[0],
            time: bookingState.selectedTime,
            client: bookingState.clientInfo,
            status: 'upcoming',
            createdAt: new Date().toISOString()
        };
        
        // Sauvegarder dans localStorage
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        bookings.push(booking);
        localStorage.setItem('bookings', JSON.stringify(bookings));
        
        // Marquer le créneau comme non disponible
        const slotIndex = availableSlots.findIndex(slot => 
            slot.date === booking.date && 
            slot.time === booking.time
        );
        if (slotIndex !== -1) {
            availableSlots[slotIndex].available = false;
            localStorage.setItem('availableSlots', JSON.stringify(availableSlots));
        }
        
        // Afficher la confirmation
        displayConfirmation(booking);
        goToStep(4);
    }
    
    /**
     * Afficher la confirmation
     */
    function displayConfirmation(booking) {
        const service = booking.service;
        const date = new Date(booking.date);
        
        // Formater la date
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const formattedDate = date.toLocaleDateString('fr-FR', options);
        
        document.getElementById('confirmService').textContent = service.title;
        document.getElementById('confirmDate').textContent = formattedDate;
        document.getElementById('confirmTime').textContent = booking.time;
        document.getElementById('confirmDuration').textContent = `${service.duration} minutes`;
        document.getElementById('confirmBookingId').textContent = booking.id;
    }
    
    /**
     * Réinitialiser la réservation
     */
    function resetBooking() {
        bookingState = {
            currentStep: 1,
            selectedService: null,
            selectedDate: null,
            selectedTime: null,
            clientInfo: {}
        };
        
        // Réinitialiser le formulaire
        document.getElementById('clientForm').reset();
        
        // Désactiver les boutons
        document.getElementById('nextToDateBtn').disabled = true;
        document.getElementById('nextToInfoBtn').disabled = true;
        
        // Réinitialiser les sélections visuelles
        document.querySelectorAll('.service-option.selected').forEach(el => {
            el.classList.remove('selected');
        });
        document.querySelectorAll('.calendar-day.selected').forEach(el => {
            el.classList.remove('selected');
        });
        
        // Vider les créneaux horaires
        document.getElementById('timeSlots').innerHTML = '';
        document.getElementById('timeSlotsTitle').textContent = 'Sélectionnez d\'abord une date';
    }
    
});