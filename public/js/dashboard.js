// Variables globales
let currentUser = null;
let currentCompany = null;

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    // Afficher la date actuelle
    updateCurrentDate();
    
    // 1. Charger les données de l'entreprise depuis localStorage ou session
    loadCompanyData();
    
    // 2. Simuler la connexion d'un utilisateur
    simulateUserLogin();
    
    // 3. Mettre à jour l'interface
    updateUserInterface();
    
    // 4. Générer le contenu du dashboard
    generateDashboardContent();
    
    // 5. Initialiser les événements
    initEventListeners();
    
    // 6. Charger le mode sombre si déjà activé
    loadDarkMode();
});

// Fonction pour charger les données de l'entreprise
async function loadCompanyData() {
    // Vérifier d'abord dans localStorage (pour éviter les requêtes inutiles)
    const storedCompany = localStorage.getItem('companyData');
    
    if (storedCompany) {
        currentCompany = JSON.parse(storedCompany);
        console.log('Entreprise chargée depuis localStorage:', currentCompany);
        return;
    }
    
    try {
        // Si vous avez une API pour récupérer les données de l'entreprise
        // const response = await fetch('/api/company');
        // currentCompany = await response.json();
        
        // Pour l'exemple, nous allons simuler une requête API
        // Remplacer par votre propre logique de récupération des données
        
        // Simulation des données depuis votre table SQL
        // Basé sur votre capture d'écran, voici la structure :
        currentCompany = {
            id_entreprises: 1,
            nom_entreprises: "HumanFlow",
            nom_utilisateurs: "Rakotoarison", // Ce semble être le nom du contact
            email_entreprises: "humanflow@humanflow.com",
            // Note: Le password ne devrait pas être récupéré côté client
        };
        
        // Stocker dans localStorage pour les prochains chargements
        localStorage.setItem('companyData', JSON.stringify(currentCompany));
        
    } catch (error) {
        console.error('Erreur lors du chargement des données de l\'entreprise:', error);
        
        // Données par défaut en cas d'erreur
        currentCompany = {
            id_entreprises: 1,
            nom_entreprises: "HumanFlow",
            nom_utilisateurs: "Administrateur",
            email_entreprises: "contact@humanflow.com"
        };
    }
}

// Fonction pour simuler la connexion d'un utilisateur
function simulateUserLogin() {
    // Dans une application réelle, vous récupérez ces infos depuis votre API
    const storedUser = localStorage.getItem('currentUser');
    
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
    } else {
        // Simulation d'un utilisateur (à remplacer par votre logique d'authentification)
        currentUser = {
            id: 1,
            firstName: getFirstNameFromCompanyName(),
            lastName: getLastNameFromCompanyName(),
            email: currentCompany ? currentCompany.email_entreprises : "admin@entreprise.com",
            role: "Administrateur",
            avatar: getInitialsFromCompanyName()
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
}

// Fonctions utilitaires pour extraire les informations du nom d'entreprise
function getFirstNameFromCompanyName() {
    if (!currentCompany) return "Admin";
    
    // Essayer d'extraire le prénom du nom d'utilisateur
    const userName = currentCompany.nom_utilisateurs || "";
    const parts = userName.split(' ');
    
    // Si le nom d'utilisateur contient un prénom
    if (parts.length > 1) {
        return parts[0]; // Premier mot comme prénom
    }
    
    // Sinon, utiliser le nom de l'entreprise
    const companyName = currentCompany.nom_entreprises || "";
    const companyParts = companyName.split(' ');
    
    if (companyParts.length > 0) {
        return companyParts[0];
    }
    
    return "Admin";
}

function getLastNameFromCompanyName() {
    if (!currentCompany) return "Système";
    
    const userName = currentCompany.nom_utilisateurs || "";
    const parts = userName.split(' ');
    
    // Si le nom d'utilisateur contient un nom de famille
    if (parts.length > 1) {
        return parts.slice(1).join(' '); // Tout sauf le premier mot
    }
    
    return "Système";
}

function getInitialsFromCompanyName() {
    if (!currentCompany) return "AS"; // Admin Système
    
    const firstName = getFirstNameFromCompanyName();
    const lastName = getLastNameFromCompanyName();
    
    if (firstName && lastName) {
        return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
    }
    
    const companyName = currentCompany.nom_entreprises || "";
    if (companyName.length >= 2) {
        return companyName.substring(0, 2).toUpperCase();
    }
    
    return "HF"; // HumanFlow par défaut
}

// Fonction pour mettre à jour la date
function updateCurrentDate() {
    const currentDateElement = document.getElementById('currentDate');
    const currentDate = new Date();
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    currentDateElement.textContent = currentDate.toLocaleDateString('fr-FR', options);
}

// Fonction pour mettre à jour l'interface avec les informations
function updateUserInterface() {
    // Afficher un loader pendant le chargement
    showLoader(true);
    
    setTimeout(() => {
        // Mettre à jour les informations de l'entreprise
        if (currentCompany) {
            // Logo de l'entreprise
            const companyLogo = document.getElementById('companyLogo');
            if (companyLogo) {
                const initials = getCompanyInitials();
                companyLogo.textContent = initials;
            }
            
            // Titre de l'entreprise
            const companyTitle = document.getElementById('companyTitle');
            if (companyTitle && currentCompany.nom_entreprises) {
                companyTitle.textContent = currentCompany.nom_entreprises;
            }
            
            // Nom de l'entreprise dans le footer
            const companyNameElement = document.getElementById('companyName');
            if (companyNameElement && currentCompany.nom_entreprises) {
                companyNameElement.textContent = currentCompany.nom_entreprises;
            }
        }
        
        // Mettre à jour les informations de l'utilisateur
        if (currentUser) {
            // Avatar
            const userAvatar = document.getElementById('userAvatar');
            if (userAvatar) {
                userAvatar.textContent = currentUser.avatar || "AS";
                // Vous pouvez aussi ajouter une couleur basée sur le nom
                userAvatar.style.background = generateColorFromName(currentUser.firstName + currentUser.lastName);
            }
            
            // Nom complet
            const userName = document.getElementById('userName');
            if (userName) {
                userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
            }
            
            // Rôle
            const userRole = document.getElementById('userRole');
            if (userRole) {
                userRole.textContent = currentUser.role || "Utilisateur";
            }
            
            // Message de bienvenue
            const welcomeMessage = document.getElementById('welcomeMessage');
            if (welcomeMessage) {
                const hour = new Date().getHours();
                let greeting = '';
                
                if (hour < 12) {
                    greeting = 'Bonjour';
                } else if (hour < 18) {
                    greeting = 'Bon après-midi';
                } else {
                    greeting = 'Bonsoir';
                }
                
                welcomeMessage.textContent = `${greeting}, ${currentUser.firstName} 👋`;
            }
        }
        
        // Cacher le loader
        showLoader(false);
        
    }, 500); // Petit délai pour simuler le chargement
}

// Fonction pour générer les initiales de l'entreprise
function getCompanyInitials() {
    if (!currentCompany || !currentCompany.nom_entreprises) {
        return "HF";
    }
    
    const companyName = currentCompany.nom_entreprises;
    const words = companyName.split(' ');
    
    if (words.length >= 2) {
        return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
    } else if (companyName.length >= 2) {
        return companyName.substring(0, 2).toUpperCase();
    }
    
    return "HF";
}

// Fonction pour générer une couleur basée sur un nom
function generateColorFromName(name) {
    if (!name) return '#2563eb';
    
    // Générer un hash à partir du nom
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Convertir le hash en couleur hexadécimale
    let color = '#';
    for (let i = 0; i < 3; i++) {
        const value = (hash >> (i * 8)) & 0xFF;
        color += ('00' + value.toString(16)).substr(-2);
    }
    
    // Assombrir légèrement la couleur
    return darkenColor(color, 20);
}

// Fonction utilitaire pour assombrir une couleur
function darkenColor(color, percent) {
    const num = parseInt(color.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) - amt;
    const G = (num >> 8 & 0x00FF) - amt;
    const B = (num & 0x0000FF) - amt;
    
    return "#" + (
        0x1000000 +
        (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
        (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
        (B < 255 ? B < 1 ? 0 : B : 255)
    ).toString(16).slice(1);
}

// Fonction pour afficher/cacher le loader
function showLoader(show) {
    const elements = document.querySelectorAll('.user-name, .user-role, .company-name, #welcomeMessage');
    
    elements.forEach(element => {
        if (show) {
            element.classList.add('hidden');
            // Ajouter un loader avant l'élément
            const loader = document.createElement('span');
            loader.className = 'loader';
            element.parentNode.insertBefore(loader, element);
        } else {
            element.classList.remove('hidden');
            // Retirer le loader
            const loader = element.parentNode.querySelector('.loader');
            if (loader) {
                loader.remove();
            }
        }
    });
}

// Fonction pour générer tout le contenu du dashboard
function generateDashboardContent() {
    generateStatCards();
    generateDepartmentChart();
    generateGrowthChart();
    generateEmployeesList();
    generateRequestsList();
}

// Les autres fonctions restent largement inchangées...
// Données des cartes de statistiques
const STAT_CARDS_DATA = [
    { title: 'Effectif total', value: '247', change: 5.2, icon: '👥', color: 'rgba(59, 130, 246, 0.1)', iconColor: '#3b82f6' },
    { title: 'Congés en cours', value: '18', change: -2.1, icon: '🏖️', color: 'rgba(245, 158, 11, 0.1)', iconColor: '#f59e0b' },
    { title: 'Candidatures', value: '42', change: 12.5, icon: '📋', color: 'rgba(16, 185, 129, 0.1)', iconColor: '#10b981' },
];

const DEPARTMENT_DATA = [
    { label: 'IT', value: 45, color: 'linear-gradient(180deg, #6366f1 0%, #818cf8 100%)' },
    { label: 'Ventes', value: 38, color: 'linear-gradient(180deg, #3b82f6 0%, #60a5fa 100%)' },
    { label: 'Market', value: 32, color: 'linear-gradient(180deg, #ec4899 0%, #f472b6 100%)' },
    { label: 'Fin.', value: 28, color: 'linear-gradient(180deg, #10b981 0%, #34d399 100%)' },
    { label: 'RH', value: 18, color: 'linear-gradient(180deg, #8b5cf6 0%, #a78bfa 100%)' },
    { label: 'Prod.', value: 86, color: 'linear-gradient(180deg, #f59e0b 0%, #fbbf24 100%)' },
];

const EMPLOYEE_GROWTH_DATA = [
    { label: 'Jan', value: 220 }, { label: 'Fév', value: 225 }, { label: 'Mar', value: 228 },
    { label: 'Avr', value: 232 }, { label: 'Mai', value: 235 }, { label: 'Juin', value: 240 },
    { label: 'Juil', value: 242 }, { label: 'Août', value: 245 }, { label: 'Sep', value: 247 },
];

const EMPLOYEES_DATA = [
    { id: 1, name: 'Marie Martin', position: 'Développeuse', department: 'IT', date: '2023-10-15', avatar: 'MM', color: '#6366f1' },
    { id: 2, name: 'Pierre Dubois', position: 'Commercial', department: 'Ventes', date: '2023-10-10', avatar: 'PD', color: '#ec4899' },
    { id: 3, name: 'Sophie Bernard', position: 'Designer', department: 'Marketing', date: '2023-10-05', avatar: 'SB', color: '#8b5cf6' },
    { id: 4, name: 'Thomas Leroy', position: 'Analyste', department: 'Finance', date: '2023-10-01', avatar: 'TL', color: '#10b981' },
];

const LEAVE_REQUESTS = [
    { name: 'Émilie Renault', type: 'CP', time: '5j', date: '15 Nov', avatar: 'ER', color: '#f472b6' },
    { name: 'Paul Lefevre', type: 'Formation', time: '2j', date: '8 Nov', avatar: 'PL', color: '#fbbf24' },
];

// Fonctions de génération du contenu
function generateStatCards() {
    const statsGrid = document.getElementById('statsGrid');
    if (!statsGrid) return;
    
    statsGrid.innerHTML = '';
    
    STAT_CARDS_DATA.forEach(stat => {
        const statCard = document.createElement('div');
        statCard.className = 'stat-card';
        statCard.innerHTML = `
            <div class="stat-header">
                <div class="stat-icon-bg" style="background-color: ${stat.color}; color: ${stat.iconColor}">${stat.icon}</div>
                <span class="change-badge ${stat.change >= 0 ? 'positive' : 'negative'}">
                    ${stat.change >= 0 ? '+' : ''}${stat.change}%
                </span>
            </div>
            <div class="stat-content">
                <h3 class="stat-value">${stat.value}</h3>
                <p class="stat-title">${stat.title}</p>
            </div>
        `;
        statsGrid.appendChild(statCard);
    });
}

// ... (les autres fonctions de génération restent similaires)

function generateDepartmentChart() {
    const chartBars = document.getElementById('departmentChartBars');
    if (!chartBars) return;
    
    chartBars.innerHTML = '';
    
    const maxValue = Math.max(...DEPARTMENT_DATA.map(d => d.value));
    
    DEPARTMENT_DATA.forEach(item => {
        const barContainer = document.createElement('div');
        barContainer.className = 'chart-bar-container';
        barContainer.innerHTML = `
            <div class="tooltip">${item.value}%</div>
            <div class="chart-bar-wrapper">
                <div class="chart-bar-fill" style="height: ${(item.value / maxValue) * 100}%; background: ${item.color}"></div>
            </div>
            <div class="chart-bar-label">${item.label}</div>
        `;
        chartBars.appendChild(barContainer);
    });
}

function generateGrowthChart() {
    const chartBars = document.getElementById('growthChartBars');
    if (!chartBars) return;
    
    chartBars.innerHTML = '';
    
    const maxValue = Math.max(...EMPLOYEE_GROWTH_DATA.map(d => d.value));
    
    EMPLOYEE_GROWTH_DATA.forEach(item => {
        const barContainer = document.createElement('div');
        barContainer.className = 'chart-bar-container';
        barContainer.innerHTML = `
            <div class="tooltip">${item.value}</div>
            <div class="chart-bar-wrapper">
                <div class="chart-bar-fill" style="height: ${(item.value / maxValue) * 100}%"></div>
            </div>
            <div class="chart-bar-label">${item.label}</div>
        `;
        chartBars.appendChild(barContainer);
    });
}

function generateEmployeesList() {
    const employeesList = document.getElementById('employeesList');
    if (!employeesList) return;
    
    employeesList.innerHTML = '';
    
    EMPLOYEES_DATA.forEach(employee => {
        const employeeItem = document.createElement('div');
        employeeItem.className = 'employee-item';
        employeeItem.innerHTML = `
            <div class="employee-avatar-wrapper" style="background: ${employee.color}">${employee.avatar}</div>
            <div class="employee-info">
                <h4 class="employee-name">${employee.name}</h4>
                <p class="employee-position">${employee.position}</p>
            </div>
            <div class="employee-meta">
                <span class="dept-tag">${employee.department}</span>
            </div>
        `;
        employeesList.appendChild(employeeItem);
    });
}

function generateRequestsList() {
    const requestsList = document.getElementById('requestsList');
    if (!requestsList) return;
    
    requestsList.innerHTML = '';
    
    LEAVE_REQUESTS.forEach((req, index) => {
        const requestItem = document.createElement('div');
        requestItem.className = 'request-item';
        requestItem.innerHTML = `
            <div class="employee-avatar-wrapper small" style="background: ${req.color}">${req.avatar}</div>
            <div class="request-info">
                <h4 class="request-name">${req.name}</h4>
                <p class="request-type">${req.type} • <span class="text-date">${req.date}</span></p>
            </div>
            <div class="request-actions">
                <button class="btn-icon approve" data-request-index="${index}">✓</button>
                <button class="btn-icon deny" data-request-index="${index}">✕</button>
            </div>
        `;
        requestsList.appendChild(requestItem);
    });
}

// Fonction pour initialiser les événements
function initEventListeners() {
    // Menu mobile
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
    
    // Navigation du menu
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            menuItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            if (window.innerWidth <= 1024 && sidebar) {
                sidebar.classList.remove('active');
            }
            
            const tab = this.getAttribute('data-tab');
            console.log(`Charger le contenu pour l'onglet: ${tab}`);
        });
    });
    
    // Boutons d'approbation/rejet des demandes
    document.addEventListener('click', function(e) {
        if (e.target.closest('.btn-icon.approve')) {
            const requestIndex = e.target.closest('.btn-icon').getAttribute('data-request-index');
            approveRequest(requestIndex);
        }
        
        if (e.target.closest('.btn-icon.deny')) {
            const requestIndex = e.target.closest('.btn-icon').getAttribute('data-request-index');
            denyRequest(requestIndex);
        }
    });
    
    // Toggle mode sombre
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', function() {
            if (this.checked) {
                document.body.classList.add('dark-mode');
                localStorage.setItem('darkMode', 'enabled');
            } else {
                document.body.classList.remove('dark-mode');
                localStorage.setItem('darkMode', 'disabled');
            }
        });
    }
    
    // Recherche
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            console.log(`Recherche: ${this.value}`);
        });
    }
    
    // Notification
    const notificationBtn = document.querySelector('.notification');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            alert('Vous avez 3 notifications non lues');
        });
    }
}

// Fonctions pour les demandes
function approveRequest(index) {
    if (LEAVE_REQUESTS[index]) {
        alert(`Demande de ${LEAVE_REQUESTS[index].name} approuvée`);
    }
}

function denyRequest(index) {
    if (LEAVE_REQUESTS[index] && confirm(`Voulez-vous vraiment refuser la demande de ${LEAVE_REQUESTS[index].name} ?`)) {
        alert(`Demande de ${LEAVE_REQUESTS[index].name} refusée`);
    }
}

// Fonction pour charger le mode sombre
function loadDarkMode() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    
    if (!darkModeToggle) return;
    
    if (localStorage.getItem('darkMode') === 'enabled') {
        document.body.classList.add('dark-mode');
        darkModeToggle.checked = true;
    } else {
        // Vérifier les préférences système
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.body.classList.add('dark-mode');
            darkModeToggle.checked = true;
            localStorage.setItem('darkMode', 'enabled');
        }
    }
}

// Version API réelle (à décommenter et adapter)
/*
async function fetchCompanyDataFromAPI() {
    try {
        // Récupérer l'ID de l'entreprise depuis localStorage ou session
        const companyId = localStorage.getItem('companyId') || 
                         sessionStorage.getItem('companyId') || 
                         1; // Valeur par défaut
        
        const response = await fetch(`/api/entreprises/${companyId}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Erreur lors de la récupération des données');
        }
        
        const data = await response.json();
        
        // Mettre à jour les variables globales
        currentCompany = data;
        currentUser = {
            id: data.id_utilisateur || 1,
            firstName: data.nom_utilisateurs ? data.nom_utilisateurs.split(' ')[0] : 'Admin',
            lastName: data.nom_utilisateurs ? data.nom_utilisateurs.split(' ').slice(1).join(' ') : 'Système',
            email: data.email_entreprises,
            role: 'Administrateur',
            avatar: data.nom_entreprises ? data.nom_entreprises.substring(0, 2).toUpperCase() : 'AS'
        };
        
        // Mettre à jour l'interface
        updateUserInterface();
        
    } catch (error) {
        console.error('Erreur:', error);
        // Afficher une erreur ou des données par défaut
    }
}
*/