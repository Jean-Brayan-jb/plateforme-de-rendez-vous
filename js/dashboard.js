/**
 * Dashboard.js
 * Gère le tableau de bord professionnel avec gestion des rendez-vous et disponibilités
 */

document.addEventListener('DOMContentLoaded', function() {
    
    // Charger les données
    let bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    let availableSlots = JSON.parse(localStorage.getItem('availableSlots') || '[]');
    
    // État du dashboard
    let currentFilter = 'all';
    let currentTab = 'appointments';
    let deleteTarget = null;
    
    // Initialiser le dashboard
    initDashboard();
    
    /**
     * Initialiser le dashboard
     */
    function initDashboard() {
        updateStats();
        displayAppointments(bookings, currentFilter);
        displayAvailableSlots();
        setupTabNavigation();
        setupFilterButtons();
        setupAvailabilityManagement();
        setupModals();
    }
    
    /**
     * Mettre à jour les statistiques
     */
    function updateStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayStr = today.toISOString().split('T')[0];
        
        // Total des rendez-vous
        document.getElementById('totalBookings').textContent = bookings.length;
        
        // Rendez-vous à venir
        const upcoming = bookings.filter(b => {
            const bookingDate = new Date(b.date);
            return bookingDate >= today && b.status !== 'cancelled';
        });
        document.getElementById('upcomingBookings').textContent = upcoming.length;
        
        // Rendez-vous aujourd'hui
        const todayBookings = bookings.filter(b => b.date === todayStr && b.status !== 'cancelled');
        document.getElementById('todayBookings').textContent = todayBookings.length;
        
        // Créneaux disponibles
        const available = availableSlots.filter(s => s.available);
        document.getElementById('availableSlots').textContent = available.length;
    }
    
    /**
     * Afficher les rendez-vous
     */
    function displayAppointments(appointmentsList, filter = 'all') {
        const tbody = document.getElementById('appointmentsTableBody');
        const emptyState = document.getElementById('emptyAppointments');
        
        // Filtrer les rendez-vous
        let filtered = appointmentsList;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayStr = today.toISOString().split('T')[0];
        
        if (filter === 'upcoming') {
            filtered = appointmentsList.filter(b => {
                const bookingDate = new Date(b.date);
                return bookingDate >= today && b.status !== 'cancelled';
            });
        } else if (filter === 'today') {
            filtered = appointmentsList.filter(b => b.date === todayStr && b.status !== 'cancelled');
        } else if (filter === 'past') {
            filtered = appointmentsList.filter(b => {
                const bookingDate = new Date(b.date);
                return bookingDate < today;
            });
        }
        
        // Trier par date et heure (plus récents en premier pour upcoming, inverse pour past)
        filtered.sort((a, b) => {
            const dateCompare = new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time);
            return filter === 'past' ? -dateCompare : dateCompare;
        });
        
        if (filtered.length === 0) {
            tbody.innerHTML = '';
            tbody.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }
        
        tbody.style.display = 'table-row-group';
        emptyState.style.display = 'none';
        tbody.innerHTML = '';
        
        filtered.forEach(booking => {
            const row = createAppointmentRow(booking);
            tbody.appendChild(row);
        });
    }
    
    /**
     * Créer une ligne de rendez-vous
     */
    function createAppointmentRow(booking) {
        const row = document.createElement('tr');
        
        // Formater la date
        const date = new Date(booking.date);
        const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
        const formattedDate = date.toLocaleDateString('fr-FR', options);
        
        // Déterminer le statut
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const bookingDate = new Date(booking.date);
        const todayStr = today.toISOString().split('T')[0];
        
        let status = 'upcoming';
        let statusLabel = 'À venir';
        let statusClass = 'status-upcoming';
        
        if (booking.date === todayStr) {
            status = 'today';
            statusLabel = 'Aujourd\'hui';
            statusClass = 'status-today';
        } else if (bookingDate < today) {
            status = 'past';
            statusLabel = 'Passé';
            statusClass = 'status-past';
        }
        
        row.innerHTML = `
            <td>${formattedDate}</td>
            <td><strong>${booking.time}</strong></td>
            <td>${booking.client.name}</td>
            <td>${booking.service.title}</td>
            <td><span class="status-badge ${statusClass}">${statusLabel}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" onclick="viewAppointmentDetails('${booking.id}')">
                        Voir
                    </button>
                    <button class="action-btn action-btn-delete" onclick="deleteAppointment('${booking.id}')">
                        Supprimer
                    </button>
                </div>
            </td>
        `;
        
        return row;
    }
    
    /**
     * Voir les détails d'un rendez-vous
     */
    window.viewAppointmentDetails = function(bookingId) {
        const booking = bookings.find(b => b.id === bookingId);
        if (!booking) return;
        
        const modal = document.getElementById('appointmentModal');
        const detailsContainer = document.getElementById('appointmentDetails');
        
        // Formater la date
        const date = new Date(booking.date);
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const formattedDate = date.toLocaleDateString('fr-FR', options);
        
        detailsContainer.innerHTML = `
            <div class="detail-item">
                <span class="detail-label">Numéro de réservation :</span>
                <span class="detail-value">${booking.id}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Service :</span>
                <span class="detail-value">${booking.service.title}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Date :</span>
                <span class="detail-value">${formattedDate}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Heure :</span>
                <span class="detail-value">${booking.time}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Durée :</span>
                <span class="detail-value">${booking.service.duration} minutes</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Prix :</span>
                <span class="detail-value">${booking.service.price} €</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Client :</span>
                <span class="detail-value">${booking.client.name}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Email :</span>
                <span class="detail-value">${booking.client.email}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Téléphone :</span>
                <span class="detail-value">${booking.client.phone}</span>
            </div>
            ${booking.client.message ? `
            <div class="detail-item">
                <span class="detail-label">Message :</span>
                <span class="detail-value">${booking.client.message}</span>
            </div>
            ` : ''}
        `;
        
        modal.classList.add('active');
    };
    
    /**
     * Supprimer un rendez-vous
     */
    window.deleteAppointment = function(bookingId) {
        const booking = bookings.find(b => b.id === bookingId);
        if (!booking) return;
        
        deleteTarget = { type: 'appointment', id: bookingId };
        
        const modal = document.getElementById('deleteModal');
        const message = document.getElementById('deleteModalMessage');
        
        const date = new Date(booking.date);
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const formattedDate = date.toLocaleDateString('fr-FR', options);
        
        message.textContent = `Êtes-vous sûr de vouloir supprimer le rendez-vous du ${formattedDate} à ${booking.time} avec ${booking.client.name} ?`;
        
        modal.classList.add('active');
    };
    
    /**
     * Confirmer la suppression
     */
    function confirmDelete() {
        if (!deleteTarget) return;
        
        if (deleteTarget.type === 'appointment') {
            const booking = bookings.find(b => b.id === deleteTarget.id);
            if (booking) {
                // Libérer le créneau
                const slotIndex = availableSlots.findIndex(s => 
                    s.date === booking.date && s.time === booking.time
                );
                if (slotIndex !== -1) {
                    availableSlots[slotIndex].available = true;
                }
            }
            
            // Supprimer le rendez-vous
            bookings = bookings.filter(b => b.id !== deleteTarget.id);
            localStorage.setItem('bookings', JSON.stringify(bookings));
            localStorage.setItem('availableSlots', JSON.stringify(availableSlots));
            
            // Rafraîchir l'affichage
            updateStats();
            displayAppointments(bookings, currentFilter);
            displayAvailableSlots();
            
        } else if (deleteTarget.type === 'slot') {
            // Supprimer le créneau
            availableSlots = availableSlots.filter(s => s.id !== deleteTarget.id);
            localStorage.setItem('availableSlots', JSON.stringify(availableSlots));
            
            // Rafraîchir l'affichage
            updateStats();
            displayAvailableSlots();
        }
        
        closeModal('deleteModal');
        deleteTarget = null;
    }
    
    /**
     * Afficher les créneaux disponibles
     */
    function displayAvailableSlots() {
        const container = document.getElementById('slotsList');
        const emptyState = document.getElementById('emptySlots');
        
        const available = availableSlots.filter(s => s.available);
        
        // Trier par date et heure
        available.sort((a, b) => {
            return new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time);
        });
        
        if (available.length === 0) {
            container.innerHTML = '';
            container.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }
        
        container.style.display = 'flex';
        emptyState.style.display = 'none';
        container.innerHTML = '';
        
        // Grouper par date
        const groupedByDate = {};
        available.forEach(slot => {
            if (!groupedByDate[slot.date]) {
                groupedByDate[slot.date] = [];
            }
            groupedByDate[slot.date].push(slot);
        });
        
        // Afficher chaque groupe
        Object.keys(groupedByDate).forEach(date => {
            const slots = groupedByDate[date];
            const dateObj = new Date(date);
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            const formattedDate = dateObj.toLocaleDateString('fr-FR', options);
            
            const times = slots.map(s => s.time).join(', ');
            
            const slotItem = document.createElement('div');
            slotItem.className = 'slot-item';
            
            slotItem.innerHTML = `
                <div class="slot-info">
                    <div class="slot-date">${formattedDate}</div>
                    <div class="slot-time">${slots.length} créneau(x) : ${times}</div>
                </div>
                <div class="slot-actions">
                    ${slots.map(s => `
                        <button class="action-btn action-btn-delete" onclick="deleteSlot('${s.id}')">
                            ${s.time}
                        </button>
                    `).join('')}
                </div>
            `;
            
            container.appendChild(slotItem);
        });
    }
    
    /**
     * Supprimer un créneau
     */
    window.deleteSlot = function(slotId) {
        const slot = availableSlots.find(s => s.id === slotId);
        if (!slot) return;
        
        deleteTarget = { type: 'slot', id: slotId };
        
        const modal = document.getElementById('deleteModal');
        const message = document.getElementById('deleteModalMessage');
        
        const date = new Date(slot.date);
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const formattedDate = date.toLocaleDateString('fr-FR', options);
        
        message.textContent = `Êtes-vous sûr de vouloir supprimer le créneau du ${formattedDate} à ${slot.time} ?`;
        
        modal.classList.add('active');
    };
    
    /**
     * Configurer la navigation par onglets
     */
    function setupTabNavigation() {
        const tabButtons = document.querySelectorAll('.tab-button');
        
        tabButtons.forEach(button => {
            button.addEventListener('click', function() {
                const tab = this.dataset.tab;
                
                // Mettre à jour les boutons
                tabButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                // Mettre à jour le contenu
                document.querySelectorAll('.tab-content').forEach(content => {
                    content.classList.remove('active');
                });
                document.getElementById(`${tab}Tab`).classList.add('active');
                
                currentTab = tab;
            });
        });
    }
    
    /**
     * Configurer les boutons de filtre
     */
    function setupFilterButtons() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                const filter = this.dataset.filter;
                
                // Mettre à jour les boutons
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                // Filtrer et afficher
                currentFilter = filter;
                displayAppointments(bookings, filter);
            });
        });
    }
    
    /**
     * Configurer la gestion des disponibilités
     */
    function setupAvailabilityManagement() {
        const addSlotBtn = document.getElementById('addSlotBtn');
        const cancelSlotBtn = document.getElementById('cancelSlotBtn');
        const addSlotForm = document.getElementById('addSlotForm');
        const formContainer = document.getElementById('addSlotFormContainer');
        
        // Ouvrir le formulaire
        addSlotBtn.addEventListener('click', function() {
            formContainer.style.display = 'block';
            formContainer.scrollIntoView({ behavior: 'smooth' });
            
            // Définir la date minimale à aujourd'hui
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('slotDate').min = today;
        });
        
        // Fermer le formulaire
        cancelSlotBtn.addEventListener('click', function() {
            formContainer.style.display = 'none';
            addSlotForm.reset();
        });
        
        // Soumettre le formulaire
        addSlotForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addNewSlots();
        });
    }
    
    /**
     * Ajouter de nouveaux créneaux
     */
    function addNewSlots() {
        const date = document.getElementById('slotDate').value;
        const startTime = document.getElementById('slotStartTime').value;
        const endTime = document.getElementById('slotEndTime').value;
        const duration = parseInt(document.getElementById('slotDuration').value);
        
        if (!date || !startTime || !endTime) {
            alert('Veuillez remplir tous les champs.');
            return;
        }
        
        // Vérifier que l'heure de fin est après l'heure de début
        if (endTime <= startTime) {
            alert('L\'heure de fin doit être après l\'heure de début.');
            return;
        }
        
        // Générer les créneaux
        const slots = generateTimeSlots(date, startTime, endTime, duration);
        
        // Vérifier les doublons
        let added = 0;
        slots.forEach(slot => {
            const exists = availableSlots.find(s => 
                s.date === slot.date && s.time === slot.time
            );
            if (!exists) {
                availableSlots.push(slot);
                added++;
            }
        });
        
        if (added === 0) {
            alert('Tous les créneaux existent déjà.');
            return;
        }
        
        // Sauvegarder
        localStorage.setItem('availableSlots', JSON.stringify(availableSlots));
        
        // Rafraîchir l'affichage
        updateStats();
        displayAvailableSlots();
        
        // Réinitialiser et fermer le formulaire
        document.getElementById('addSlotForm').reset();
        document.getElementById('addSlotFormContainer').style.display = 'none';
        
        alert(`${added} créneau(x) ajouté(s) avec succès.`);
    }
    
    /**
     * Générer des créneaux horaires
     */
    function generateTimeSlots(date, startTime, endTime, duration) {
        const slots = [];
        
        // Convertir les heures en minutes
        const [startHour, startMin] = startTime.split(':').map(Number);
        const [endHour, endMin] = endTime.split(':').map(Number);
        
        let currentMinutes = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;
        
        while (currentMinutes + duration <= endMinutes) {
            const hours = Math.floor(currentMinutes / 60);
            const minutes = currentMinutes % 60;
            const time = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
            
            slots.push({
                id: `slot_${date}_${time}_${Date.now()}`,
                date: date,
                time: time,
                available: true
            });
            
            currentMinutes += duration;
        }
        
        return slots;
    }
    
    /**
     * Configurer les modales
     */
    function setupModals() {
        // Fermer sur overlay
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', function() {
                closeModal(this.closest('.modal').id);
            });
        });
        
        // Bouton de fermeture
        document.getElementById('closeAppointmentModal').addEventListener('click', function() {
            closeModal('appointmentModal');
        });
        
        // Annuler la suppression
        document.getElementById('cancelDeleteBtn').addEventListener('click', function() {
            closeModal('deleteModal');
            deleteTarget = null;
        });
        
        // Confirmer la suppression
        document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);
    }
    
    /**
     * Fermer une modale
     */
    function closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }
    
});