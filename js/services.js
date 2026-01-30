/**
 * Services.js
 * Gère l'affichage et le filtrage des services
 */

// Données des services (simulation - normalement depuis une API)
const servicesData = [
    {
        id: 1,
        title: 'Consultation Initiale',
        description: 'Premier rendez-vous pour évaluer vos besoins et établir un plan d\'action personnalisé. Discussion approfondie de vos objectifs et attentes.',
        duration: 60,
        price: 80,
        icon: '💼'
    },
    {
        id: 2,
        title: 'Session de Suivi',
        description: 'Rendez-vous de suivi pour évaluer les progrès, ajuster la stratégie et répondre à vos questions. Accompagnement continu vers vos objectifs.',
        duration: 45,
        price: 60,
        icon: '📊'
    },
    {
        id: 3,
        title: 'Atelier de Groupe',
        description: 'Session collective interactive pour partager des connaissances et des expériences. Maximum 8 participants pour garantir la qualité des échanges.',
        duration: 90,
        price: 45,
        icon: '👥'
    },
    {
        id: 4,
        title: 'Consultation Express',
        description: 'Rendez-vous court pour une question spécifique ou un conseil rapide. Idéal pour les suivis ponctuels ou les questions urgentes.',
        duration: 30,
        price: 40,
        icon: '⚡'
    },
    {
        id: 5,
        title: 'Session Intensive',
        description: 'Rendez-vous approfondi pour travailler sur des sujets complexes. Analyse détaillée et solutions complètes à vos problématiques.',
        duration: 120,
        price: 140,
        icon: '🎯'
    },
    {
        id: 6,
        title: 'Consultation à Distance',
        description: 'Rendez-vous en visioconférence pour plus de flexibilité. Même qualité de service depuis le confort de votre domicile ou bureau.',
        duration: 60,
        price: 70,
        icon: '💻'
    }
];

document.addEventListener('DOMContentLoaded', function() {
    
    // Stocker les services dans le localStorage pour utilisation dans booking
    localStorage.setItem('services', JSON.stringify(servicesData));
    
    /**
     * Afficher les services sur la page
     */
    function displayServices() {
        const servicesGrid = document.getElementById('servicesGrid');
        if (!servicesGrid) return;
        
        servicesGrid.innerHTML = '';
        
        servicesData.forEach(service => {
            const serviceCard = createServiceCard(service);
            servicesGrid.appendChild(serviceCard);
        });
        
        // Animer l'apparition des cartes
        animateServiceCards();
    }
    
    /**
     * Créer une carte de service
     */
    function createServiceCard(service) {
        const card = document.createElement('article');
        card.className = 'service-card';
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        
        card.innerHTML = `
            <div class="service-image">
                <div style="font-size: 4rem;">${service.icon}</div>
            </div>
            <div class="service-content">
                <h3 class="service-title">${service.title}</h3>
                <p class="service-description">${service.description}</p>
                <div class="service-meta">
                    <span class="service-duration">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 16px; height: 16px;">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        ${service.duration} min
                    </span>
                    <span class="service-price">${service.price} €</span>
                </div>
                <a href="booking.html?service=${service.id}" class="btn btn-primary" style="width: 100%; margin-top: var(--spacing-lg);">
                    Réserver
                </a>
            </div>
        `;
        
        return card;
    }
    
    /**
     * Animer l'apparition des cartes de service
     */
    function animateServiceCards() {
        const cards = document.querySelectorAll('.service-card');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }
    
    // Initialiser l'affichage des services
    displayServices();
    
});