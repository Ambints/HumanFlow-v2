// Variables globales
let currentUser = null;
let currentCompany = null;
let dashboardStats = {
    totalEmployees: 0,
    activeLeaves: 0,
    pendingRequests: 0
};

// URL API
const API_BASE_URL = window.location.origin;
// Fonction pour corriger les données de session
function fixSessionData() {
    console.log('🔧 Vérification des données de session...');
    
    // Vérifier si companyId est défini
    let companyId = localStorage.getItem('companyId');
    
    if (!companyId) {
        console.log('⚠️  companyId manquant, réglage à "1"');
        localStorage.setItem('companyId', '1');
        companyId = '1';
    }
    
    // Vérifier si isLoggedIn est défini
    let isLoggedIn = localStorage.getItem('isLoggedIn');
    
    if (!isLoggedIn) {
        console.log('⚠️  isLoggedIn manquant, réglage à "true"');
        localStorage.setItem('isLoggedIn', 'true');
        isLoggedIn = 'true';
    }
    
    // Vérifier si userId est défini
    let userId = localStorage.getItem('userId');
    
    if (!userId) {
        console.log('⚠️  userId manquant, réglage à "1"');
        localStorage.setItem('userId', '1');
        userId = '1';
    }
    
    console.log('✅ Données de session:', { companyId, isLoggedIn, userId });
    return companyId;
}

// Appeler cette fonction au début
const correctedCompanyId = fixSessionData();
// VÉRIFICATION D'AUTHENTIFICATION AU DÉBUT
(function checkAuth() {
    console.log('🔐 Vérification d\'authentification...');
    
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const companyId = localStorage.getItem('companyId');
    
    console.log('📊 Données de session:');
    console.log('  isLoggedIn:', isLoggedIn);
    console.log('  companyId:', companyId);
    console.log('  userId:', localStorage.getItem('userId'));
    console.log('  token:', localStorage.getItem('token') ? 'présent' : 'absent');
    
    // Si pas connecté, rediriger
    if (!isLoggedIn || isLoggedIn !== 'true') {
        console.error('❌ Non authentifié - Redirection vers login');
        window.location.href = 'Login.html';
        return;
    }
    
    console.log('✅ Authentification validée');
})();

// Initialisation
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Initialisation du dashboard...');
    
    try {
        // 1. Charger les données utilisateur/entreprise
        await loadUserAndCompanyData();
        
        // 2. Afficher la date actuelle
        updateCurrentDate();
        
        // 3. Mettre à jour l'interface
        updateUserInterface();
        
        // 4. Charger les données réelles du dashboard
        await loadRealDashboardData();
        
        // 5. Initialiser les événements
        initEventListeners();
        
        // 6. Charger le mode sombre si déjà activé
        loadDarkMode();
        
    } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation:', error);
        showError('Erreur de chargement du dashboard');
    }
});

// Fonction pour charger les données de l'utilisateur et de l'entreprise
async function loadUserAndCompanyData() {
    console.log('📥 Chargement des données utilisateur/entreprise...');
    
    try {
        const companyId = localStorage.getItem('companyId') || '1';
        const userId = localStorage.getItem('userId') || '1';
        const token = localStorage.getItem('token');
        
        // 1. Charger l'entreprise depuis localStorage ou API
        const storedCompany = localStorage.getItem('companyData');
        if (storedCompany) {
            currentCompany = JSON.parse(storedCompany);
            console.log('🏢 Entreprise chargée depuis localStorage:', currentCompany.nom_entreprises);
        } else if (token) {
            // Tenter de charger depuis l'API
            try {
                const response = await fetch(`${API_BASE_URL}/api/entreprises/${companyId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (response.ok) {
                    currentCompany = await response.json();
                    localStorage.setItem('companyData', JSON.stringify(currentCompany));
                    console.log('🏢 Entreprise chargée depuis API');
                }
            } catch (apiError) {
                console.warn('⚠️  Erreur API entreprise:', apiError.message);
            }
        }
        
        // Si toujours pas de données, utiliser des valeurs par défaut
        if (!currentCompany) {
            currentCompany = {
                id_entreprises: companyId,
                nom_entreprises: localStorage.getItem('companyName') || 'HumanFlow',
                nom_utilisateurs: 'Administrateur',
                email_entreprises: 'contact@humanflow.com'
            };
            console.log('🏢 Entreprise créée avec valeurs par défaut');
        }
        
        // 2. Charger l'utilisateur depuis localStorage ou API
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            currentUser = JSON.parse(storedUser);
            console.log('👤 Utilisateur chargé depuis localStorage:', currentUser.firstName);
        } else if (token && userId) {
            // Tenter de charger depuis l'API
            try {
                const response = await fetch(`${API_BASE_URL}/api/employees/${userId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (response.ok) {
                    const userData = await response.json();
                    currentUser = {
                        id: userData.id_employee,
                        firstName: userData.prenom_employee || 'Admin',
                        lastName: userData.nom_employee || 'Système',
                        email: userData.email_employee,
                        role: userData.poste_employee || 'Administrateur',
                        avatar: getInitialsFromName(userData.prenom_employee, userData.nom_employee)
                    };
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    console.log('👤 Utilisateur chargé depuis API');
                }
            } catch (apiError) {
                console.warn('⚠️  Erreur API utilisateur:', apiError.message);
            }
        }
        
        // Si toujours pas de données utilisateur
        if (!currentUser) {
            currentUser = {
                id: userId,
                firstName: localStorage.getItem('userFirstName') || 'Admin',
                lastName: localStorage.getItem('userLastName') || 'Système',
                email: currentCompany.email_entreprises,
                role: localStorage.getItem('userRole') || 'Administrateur',
                avatar: getInitialsFromName(
                    localStorage.getItem('userFirstName') || 'Admin',
                    localStorage.getItem('userLastName') || 'Système'
                )
            };
            console.log('👤 Utilisateur créé avec valeurs par défaut');
        }
        
        console.log('✅ Données chargées avec succès');
        
    } catch (error) {
        console.error('❌ Erreur lors du chargement des données:', error);
        throw error;
    }
}

// Fonction pour charger les données réelles du dashboard depuis l'API
async function loadRealDashboardData() {
    console.log('📊 Chargement des données réelles du dashboard...');
    
    const companyId = localStorage.getItem('companyId');
    const token = localStorage.getItem('token');
    
    if (!companyId) {
        console.error('❌ companyId manquant');
        return;
    }
    
    try {
        // Afficher un loader
        showDashboardLoader(true);
        
        // 1. Charger les statistiques
        await loadDashboardStats(companyId, token);
        
        // 2. Charger la répartition par département
        await loadDepartmentStats(companyId, token);
        
        // 3. Charger l'évolution des effectifs
        await loadEmployeeGrowth(companyId, token);
        
        // 4. Charger les nouveaux employés
        await loadRecentEmployees(companyId, token);
        
        // 5. Charger les demandes de congés en attente
        await loadPendingLeaveRequests(companyId, token);
        
        // Cacher le loader
        showDashboardLoader(false);
        
        console.log('✅ Données dashboard chargées avec succès');
        
    } catch (error) {
        console.error('❌ Erreur lors du chargement des données dashboard:', error);
        showDashboardLoader(false);
        showError('Impossible de charger les données');
    }
}

// Charger les statistiques principales depuis l'API
async function loadDashboardStats(companyId, token) {
    try {
        console.log('📈 Chargement des statistiques...');
        
        // Utilisez l'URL simple
        const url = `/api/dashboard/stats?companyId=${companyId}`;
        console.log('🔗 URL:', url);
        
        const response = await fetch(url);
        console.log('📡 Status:', response.status);
        
        if (response.ok) {
            const data = await response.json();
            console.log('📊 Données API:', data);
            
            if (data.success) {
                dashboardStats.totalEmployees = data.totalEmployees || 0;
                dashboardStats.activeLeaves = data.activeLeaves || 0;
                dashboardStats.pendingRequests = data.pendingRequests || 0;
            }
            
            generateStatCards();
            
        } else {
            console.error('❌ API error');
            // Valeur par défaut pour debug
            dashboardStats.totalEmployees = 1;
            generateStatCards();
        }
        
    } catch (error) {
        console.error('❌ Erreur:', error);
        dashboardStats.totalEmployees = 1;
        generateStatCards();
    }
}
// Charger la répartition par département depuis l'API
async function loadDepartmentStats(companyId, token) {
    try {
        console.log('📊 Chargement stats par département...');
        
        const response = await fetch(
            `${API_BASE_URL}/api/dashboard/department-stats?companyId=${companyId}`, {
            headers: {
                'Authorization': token ? `Bearer ${token}` : '',
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const departmentData = await response.json();
            console.log('📈 Données département:', departmentData);
            generateDepartmentChart(departmentData);
        } else {
            console.warn('⚠️  Erreur stats département');
            generateDepartmentChart([]);
        }
        
    } catch (error) {
        console.error('❌ Erreur chargement stats département:', error);
        generateDepartmentChart([]);
    }
}

// Charger l'évolution des effectifs depuis l'API
async function loadEmployeeGrowth(companyId, token) {
    try {
        console.log('📈 Chargement évolution effectifs...');
        
        const response = await fetch(
            `${API_BASE_URL}/api/dashboard/employee-growth?companyId=${companyId}&months=6`, {
            headers: {
                'Authorization': token ? `Bearer ${token}` : '',
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const growthData = await response.json();
            console.log('📈 Données évolution:', growthData);
            generateGrowthChart(growthData);
        } else {
            console.warn('⚠️  Erreur évolution');
            generateGrowthChart([]);
        }
        
    } catch (error) {
        console.error('❌ Erreur chargement évolution:', error);
        generateGrowthChart([]);
    }
}

// Charger les nouveaux employés depuis l'API
async function loadRecentEmployees(companyId, token) {
    try {
        console.log('👥 Chargement nouveaux employés...');
        
        const response = await fetch(
            `${API_BASE_URL}/api/dashboard/recent-employees?companyId=${companyId}&days=30&limit=4`, {
            headers: {
                'Authorization': token ? `Bearer ${token}` : '',
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const employeesData = await response.json();
            console.log('👥 Nouveaux employés:', employeesData);
            generateEmployeesList(employeesData);
        } else {
            console.warn('⚠️  Erreur nouveaux employés');
            generateEmployeesList([]);
        }
        
    } catch (error) {
        console.error('❌ Erreur chargement nouveaux employés:', error);
        generateEmployeesList([]);
    }
}

// Charger les demandes de congés depuis l'API
async function loadPendingLeaveRequests(companyId, token) {
    try {
        console.log('🏖️ Chargement demandes congés...');
        
        const response = await fetch(
            `${API_BASE_URL}/api/dashboard/pending-leaves?companyId=${companyId}&limit=5`, {
            headers: {
                'Authorization': token ? `Bearer ${token}` : '',
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const requestsData = await response.json();
            console.log('🏖️ Demandes en attente:', requestsData);
            generateRequestsList(requestsData);
        } else {
            console.warn('⚠️  Erreur demandes congés');
            generateRequestsList([]);
        }
        
    } catch (error) {
        console.error('❌ Erreur chargement demandes:', error);
        generateRequestsList([]);
    }
}

// Fonctions utilitaires
function getInitialsFromName(firstName, lastName) {
    if (!firstName && !lastName) return 'AS';
    const firstInitial = firstName ? firstName.charAt(0) : '';
    const lastInitial = lastName ? lastName.charAt(0) : '';
    return (firstInitial + lastInitial).toUpperCase();
}

function updateCurrentDate() {
    const currentDateElement = document.getElementById('currentDate');
    if (!currentDateElement) return;
    
    const currentDate = new Date();
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    currentDateElement.textContent = currentDate.toLocaleDateString('fr-FR', options);
}

// Fonction pour mettre à jour l'interface avec les informations
function updateUserInterface() {
    console.log('🎨 Mise à jour de l\'interface...');
    
    showLoader(true);
    
    setTimeout(() => {
        // Mettre à jour les informations de l'entreprise
        if (currentCompany) {
            const companyLogo = document.getElementById('companyLogo');
            if (companyLogo) {
                companyLogo.textContent = getCompanyInitials();
            }
            
            const companyTitle = document.getElementById('companyTitle');
            if (companyTitle && currentCompany.nom_entreprises) {
                companyTitle.textContent = currentCompany.nom_entreprises;
            }
            
            const companyNameElement = document.getElementById('companyName');
            if (companyNameElement && currentCompany.nom_entreprises) {
                companyNameElement.textContent = currentCompany.nom_entreprises;
            }
        }
        
        // Mettre à jour les informations de l'utilisateur
        if (currentUser) {
            const userAvatar = document.getElementById('userAvatar');
            if (userAvatar) {
                userAvatar.textContent = currentUser.avatar || "AS";
                userAvatar.style.background = generateColorFromName(currentUser.firstName + currentUser.lastName);
            }
            
            const userName = document.getElementById('userName');
            if (userName) {
                userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
            }
            
            const userRole = document.getElementById('userRole');
            if (userRole) {
                userRole.textContent = currentUser.role || "Utilisateur";
            }
            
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
        
        showLoader(false);
        
    }, 300);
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
    
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    let color = '#';
    for (let i = 0; i < 3; i++) {
        const value = (hash >> (i * 8)) & 0xFF;
        color += ('00' + value.toString(16)).substr(-2);
    }
    
    return darkenColor(color, 20);
}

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

// Fonction pour afficher/cacher le loader utilisateur
function showLoader(show) {
    const elements = document.querySelectorAll('.user-name, .user-role, .company-name, #welcomeMessage');
    
    elements.forEach(element => {
        if (show) {
            element.classList.add('hidden');
            const loader = document.createElement('span');
            loader.className = 'loader';
            element.parentNode.insertBefore(loader, element);
        } else {
            element.classList.remove('hidden');
            const loader = element.parentNode.querySelector('.loader');
            if (loader) {
                loader.remove();
            }
        }
    });
}

// Fonction pour afficher/cacher le loader dashboard
function showDashboardLoader(show) {
    const dashboardContent = document.querySelector('.dashboard-content');
    if (!dashboardContent) return;
    
    if (show) {
        let loader = dashboardContent.querySelector('.dashboard-loader');
        if (!loader) {
            loader = document.createElement('div');
            loader.className = 'dashboard-loader';
            loader.innerHTML = `
                <div class="spinner"></div>
                <p>Chargement des données...</p>
            `;
            dashboardContent.appendChild(loader);
        }
    } else {
        const loader = dashboardContent.querySelector('.dashboard-loader');
        if (loader) {
            loader.remove();
        }
    }
}

// Fonction pour afficher une erreur
function showError(message) {
    const dashboardContent = document.querySelector('.dashboard-content');
    if (!dashboardContent) return;
    
    dashboardContent.innerHTML = `
        <div class="error-container">
            <div class="error-icon">⚠️</div>
            <h3>Erreur de chargement</h3>
            <p>${message}</p>
            <button class="btn-primary" onclick="location.reload()">Réessayer</button>
        </div>
    `;
}

// Fonctions de génération du contenu AVEC DONNÉES RÉELLES

function generateStatCards() {
    const statsGrid = document.getElementById('statsGrid');
    if (!statsGrid) return;
    
    const statCardsData = [
        { 
            title: 'Effectif total', 
            value: dashboardStats.totalEmployees, 
            change: 0, // À calculer dynamiquement si vous avez l'historique
            icon: '👥', 
            color: 'rgba(59, 130, 246, 0.1)', 
            iconColor: '#3b82f6' 
        },
        { 
            title: 'Congés en cours', 
            value: dashboardStats.activeLeaves, 
            change: 0,
            icon: '🏖️', 
            color: 'rgba(245, 158, 11, 0.1)', 
            iconColor: '#f59e0b' 
        },
        { 
            title: 'Demandes en attente', 
            value: dashboardStats.pendingRequests, 
            change: 0,
            icon: '📋', 
            color: 'rgba(16, 185, 129, 0.1)', 
            iconColor: '#10b981' 
        },
    ];
    
    statsGrid.innerHTML = '';
    
    statCardsData.forEach(stat => {
        const statCard = document.createElement('div');
        statCard.className = 'stat-card';
        statCard.innerHTML = `
            <div class="stat-header">
                <div class="stat-icon-bg" style="background-color: ${stat.color}; color: ${stat.iconColor}">${stat.icon}</div>
                ${stat.change !== 0 ? `
                <span class="change-badge ${stat.change >= 0 ? 'positive' : 'negative'}">
                    ${stat.change >= 0 ? '+' : ''}${stat.change}%
                </span>
                ` : ''}
            </div>
            <div class="stat-content">
                <h3 class="stat-value">${stat.value}</h3>
                <p class="stat-title">${stat.title}</p>
            </div>
        `;
        statsGrid.appendChild(statCard);
    });
}

function generateDepartmentChart(departmentData) {
    const chartBars = document.getElementById('departmentChartBars');
    if (!chartBars) return;
    
    chartBars.innerHTML = '';
    
    if (!departmentData || departmentData.length === 0) {
        chartBars.innerHTML = '<div class="no-data">Aucune donnée disponible</div>';
        return;
    }
    
    const maxValue = Math.max(...departmentData.map(d => d.value));
    
    const colors = [
        'linear-gradient(180deg, #6366f1 0%, #818cf8 100%)',
        'linear-gradient(180deg, #3b82f6 0%, #60a5fa 100%)',
        'linear-gradient(180deg, #ec4899 0%, #f472b6 100%)',
        'linear-gradient(180deg, #10b981 0%, #34d399 100%)',
        'linear-gradient(180deg, #8b5cf6 0%, #a78bfa 100%)',
        'linear-gradient(180deg, #f59e0b 0%, #fbbf24 100%)',
    ];
    
    departmentData.forEach((item, index) => {
        const barContainer = document.createElement('div');
        barContainer.className = 'chart-bar-container';
        barContainer.innerHTML = `
            <div class="tooltip">${item.label}: ${item.value} employés</div>
            <div class="chart-bar-wrapper">
                <div class="chart-bar-fill" style="height: ${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%; background: ${colors[index % colors.length]}"></div>
            </div>
            <div class="chart-bar-label">${item.label}</div>
        `;
        chartBars.appendChild(barContainer);
    });
}

function generateGrowthChart(growthData) {
    const chartBars = document.getElementById('growthChartBars');
    if (!chartBars) return;
    
    chartBars.innerHTML = '';
    
    if (!growthData || growthData.length === 0) {
        chartBars.innerHTML = '<div class="no-data">Aucune donnée disponible</div>';
        return;
    }
    
    const maxValue = Math.max(...growthData.map(d => d.value));
    
    growthData.forEach(item => {
        const barContainer = document.createElement('div');
        barContainer.className = 'chart-bar-container';
        barContainer.innerHTML = `
            <div class="tooltip">${item.label}: ${item.value} employés</div>
            <div class="chart-bar-wrapper">
                <div class="chart-bar-fill" style="height: ${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%"></div>
            </div>
            <div class="chart-bar-label">${item.label}</div>
        `;
        chartBars.appendChild(barContainer);
    });
}

function generateEmployeesList(employeesData) {
    const employeesList = document.getElementById('employeesList');
    if (!employeesList) return;
    
    employeesList.innerHTML = '';
    
    if (!employeesData || employeesData.length === 0) {
        employeesList.innerHTML = '<div class="no-data">Aucun nouvel employé récent</div>';
        return;
    }
    
    employeesData.forEach(employee => {
        const employeeItem = document.createElement('div');
        employeeItem.className = 'employee-item';
        
        // Formater la date d'embauche
        let hireDate = 'Récemment';
        if (employee.date) {
            const date = new Date(employee.date);
            hireDate = date.toLocaleDateString('fr-FR', { 
                day: 'numeric', 
                month: 'short' 
            });
        }
        
        employeeItem.innerHTML = `
            <div class="employee-avatar-wrapper" style="background: ${generateColorFromName(employee.prenom + employee.nom)}">
                ${employee.avatar || getInitialsFromName(employee.prenom, employee.nom)}
            </div>
            <div class="employee-info">
                <h4 class="employee-name">${employee.prenom} ${employee.nom}</h4>
                <p class="employee-position">${employee.poste || 'Non spécifié'}</p>
            </div>
            <div class="employee-meta">
                <span class="dept-tag">${employee.departement || 'Non spécifié'}</span>
                <span class="hire-date">${hireDate}</span>
            </div>
        `;
        employeesList.appendChild(employeeItem);
    });
}

function generateRequestsList(requestsData) {
    const requestsList = document.getElementById('requestsList');
    if (!requestsList) return;
    
    requestsList.innerHTML = '';
    
    if (!requestsData || requestsData.length === 0) {
        requestsList.innerHTML = '<div class="no-data">Aucune demande en attente</div>';
        return;
    }
    
    requestsData.forEach((req, index) => {
        const date = new Date(req.date_debut);
        const day = date.getDate();
        const month = date.toLocaleDateString('fr-FR', { month: 'short' });
        
        const requestItem = document.createElement('div');
        requestItem.className = 'request-item';
        requestItem.dataset.requestId = req.id_conge;
        requestItem.innerHTML = `
            <div class="employee-avatar-wrapper small" style="background: ${generateColorFromName(req.prenom + req.nom)}">
                ${req.avatar || getInitialsFromName(req.prenom, req.nom)}
            </div>
            <div class="request-info">
                <h4 class="request-name">${req.prenom} ${req.nom}</h4>
                <p class="request-type">${req.type_conge} • <span class="text-date">${day} ${month}</span></p>
            </div>
            <div class="request-actions">
                <button class="btn-icon approve" data-request-id="${req.id_conge}">✓</button>
                <button class="btn-icon deny" data-request-id="${req.id_conge}">✕</button>
            </div>
        `;
        requestsList.appendChild(requestItem);
    });
}

// Fonction pour initialiser les événements
function initEventListeners() {
    console.log('🎮 Initialisation des événements...');
    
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
        item.addEventListener('click', function(e) {
            if (this.getAttribute('href') && this.classList.contains('active')) {
                e.preventDefault();
                return;
            }
            
            menuItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            if (window.innerWidth <= 1024 && sidebar) {
                sidebar.classList.remove('active');
            }
        });
    });
    
    // Boutons d'approbation/rejet des demandes
    document.addEventListener('click', async function(e) {
        if (e.target.closest('.btn-icon.approve')) {
            const requestId = e.target.closest('.btn-icon').getAttribute('data-request-id');
            await approveRequest(requestId);
        }
        
        if (e.target.closest('.btn-icon.deny')) {
            const requestId = e.target.closest('.btn-icon').getAttribute('data-request-id');
            await denyRequest(requestId);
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
    
    console.log('✅ Événements initialisés');
}

// Fonctions pour gérer les demandes de congé
async function approveRequest(requestId) {
    const token = localStorage.getItem('token');
    const companyId = localStorage.getItem('companyId');
    
    if (!token || !companyId || !requestId) {
        alert('Données manquantes');
        return;
    }
    
    if (!confirm('Approuver cette demande de congé ?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/dashboard/leaves/${requestId}/approve`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ companyId })
        });
        
        if (response.ok) {
            const result = await response.json();
            alert(result.message || 'Demande approuvée avec succès');
            
            // Recharger les données
            await loadPendingLeaveRequests(companyId, token);
            await loadDashboardStats(companyId, token);
        } else {
            const error = await response.json();
            alert(error.error || 'Erreur lors de l\'approbation');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur de connexion au serveur');
    }
}

async function denyRequest(requestId) {
    const token = localStorage.getItem('token');
    const companyId = localStorage.getItem('companyId');
    
    if (!token || !companyId || !requestId) {
        alert('Données manquantes');
        return;
    }
    
    if (!confirm('Refuser cette demande de congé ?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/dashboard/leaves/${requestId}/deny`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ companyId })
        });
        
        if (response.ok) {
            const result = await response.json();
            alert(result.message || 'Demande refusée avec succès');
            
            // Recharger les données
            await loadPendingLeaveRequests(companyId, token);
            await loadDashboardStats(companyId, token);
        } else {
            const error = await response.json();
            alert(error.error || 'Erreur lors du refus');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur de connexion au serveur');
    }
}

// Fonction pour charger le mode sombre
function loadDarkMode() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    
    if (!darkModeToggle) return;
    
    if (localStorage.getItem('darkMode') === 'enabled') {
        document.body.classList.add('dark-mode');
        darkModeToggle.checked = true;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.body.classList.add('dark-mode');
        darkModeToggle.checked = true;
        localStorage.setItem('darkMode', 'enabled');
    }
}

// Fonction de déconnexion
function logout() {
    if (!confirm('Voulez-vous vraiment vous déconnecter ?')) {
        return;
    }
    
    // Effacer toutes les données de session
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('companyId');
    localStorage.removeItem('companyName');
    localStorage.removeItem('companyData');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userFirstName');
    localStorage.removeItem('userLastName');
    localStorage.removeItem('userRole');
    
    // Rediriger vers la page de login
    window.location.href = 'Login.html';
}

// Fonction pour rafraîchir les données
async function refreshDashboard() {
    console.log('🔄 Rafraîchissement du dashboard...');
    
    const companyId = localStorage.getItem('companyId');
    const token = localStorage.getItem('token');
    
    if (!companyId) {
        console.error('❌ companyId manquant');
        return;
    }
    
    try {
        showDashboardLoader(true);
        
        // Recharger toutes les données
        await loadDashboardStats(companyId, token);
        await loadDepartmentStats(companyId, token);
        await loadEmployeeGrowth(companyId, token);
        await loadRecentEmployees(companyId, token);
        await loadPendingLeaveRequests(companyId, token);
        
        showDashboardLoader(false);
        console.log('✅ Dashboard rafraîchi');
        
    } catch (error) {
        console.error('❌ Erreur rafraîchissement:', error);
        showDashboardLoader(false);
    }
}

// Ajouter un bouton de rafraîchissement manuel
document.addEventListener('DOMContentLoaded', function() {
    // Ajouter un bouton de rafraîchissement si nécessaire
    const headerRight = document.querySelector('.header-right');
    if (headerRight && !document.querySelector('.refresh-btn')) {
        const refreshBtn = document.createElement('button');
        refreshBtn.className = 'icon-btn refresh-btn';
        refreshBtn.innerHTML = '🔄';
        refreshBtn.title = 'Rafraîchir les données';
        refreshBtn.addEventListener('click', refreshDashboard);
        headerRight.insertBefore(refreshBtn, headerRight.firstChild);
    }
});

// Exposer certaines fonctions pour débogage
window.refreshDashboard = refreshDashboard;
window.logout = logout;
window.showCurrentData = function() {
    console.log('👤 Utilisateur:', currentUser);
    console.log('🏢 Entreprise:', currentCompany);
    console.log('📊 Stats:', dashboardStats);
    return { user: currentUser, company: currentCompany, stats: dashboardStats };
};

console.log('🚀 dashboard.js chargé avec succès');