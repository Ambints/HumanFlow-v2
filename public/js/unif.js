// ============================================
// JAVASCRIPT COMPLET UNIFIÉ - HUMANFLOW
// Compatible avec toutes les pages
// ============================================

// Variables globales
let currentUser = null;
let currentCompany = null;

// ============================================
// INITIALISATION
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initialisation de HumanFlow...');
    
    // Charger les données
    loadCompanyData();
    simulateUserLogin();
    updateUserInterface();
    
    // Initialiser les fonctionnalités
    updateCurrentDate();
    initDarkMode();
    initMobileMenu();
    initCommonEvents();
    
    // Initialiser selon la page
    initPageSpecific();
    
    console.log('✅ HumanFlow initialisé avec succès');
});

// ============================================
// GESTION DES DONNÉES
// ============================================

function loadCompanyData() {
    const storedCompany = localStorage.getItem('companyData');
    
    if (storedCompany) {
        currentCompany = JSON.parse(storedCompany);
    } else {
        currentCompany = {
            id_entreprises: 1,
            nom_entreprises: "HumanFlow",
            nom_utilisateurs: "Rakotoarison",
            email_entreprises: "humanflow@humanflow.com"
        };
        localStorage.setItem('companyData', JSON.stringify(currentCompany));
    }
}

function simulateUserLogin() {
    const storedUser = localStorage.getItem('currentUser');
    
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
    } else {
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

function getFirstNameFromCompanyName() {
    if (!currentCompany) return "Admin";
    const userName = currentCompany.nom_utilisateurs || "";
    const parts = userName.split(' ');
    if (parts.length > 1) return parts[0];
    const companyName = currentCompany.nom_entreprises || "";
    const companyParts = companyName.split(' ');
    return companyParts.length > 0 ? companyParts[0] : "Admin";
}

function getLastNameFromCompanyName() {
    if (!currentCompany) return "Système";
    const userName = currentCompany.nom_utilisateurs || "";
    const parts = userName.split(' ');
    return parts.length > 1 ? parts.slice(1).join(' ') : "Système";
}

function getInitialsFromCompanyName() {
    if (!currentCompany) return "AS";
    const firstName = getFirstNameFromCompanyName();
    const lastName = getLastNameFromCompanyName();
    if (firstName && lastName) {
        return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
    }
    const companyName = currentCompany.nom_entreprises || "";
    return companyName.length >= 2 ? companyName.substring(0, 2).toUpperCase() : "HF";
}

function updateUserInterface() {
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
        if (welcomeMessage && welcomeMessage.tagName === 'H2') {
            const hour = new Date().getHours();
            let greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';
            welcomeMessage.textContent = `${greeting}, ${currentUser.firstName} 👋`;
        }
    }
}

function getCompanyInitials() {
    if (!currentCompany || !currentCompany.nom_entreprises) return "HF";
    const companyName = currentCompany.nom_entreprises;
    const words = companyName.split(' ');
    if (words.length >= 2) {
        return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
    }
    return companyName.length >= 2 ? companyName.substring(0, 2).toUpperCase() : "HF";
}

// ============================================
// MODE SOMBRE
// ============================================

function initDarkMode() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    
    if (!darkModeToggle) {
        console.warn('⚠️ Bouton de toggle du thème non trouvé');
        return;
    }
    
    const savedTheme = localStorage.getItem('darkMode');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'enabled' || (!savedTheme && prefersDark)) {
        document.body.classList.add('dark-mode');
        darkModeToggle.checked = true;
    }
    
    darkModeToggle.addEventListener('change', function() {
        if (this.checked) {
            document.body.classList.add('dark-mode');
            localStorage.setItem('darkMode', 'enabled');
            showNotification('Mode sombre activé', 'success');
        } else {
            document.body.classList.remove('dark-mode');
            localStorage.setItem('darkMode', 'disabled');
            showNotification('Mode clair activé', 'success');
        }
    });
}

// ============================================
// MENU MOBILE
// ============================================

function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar') || document.querySelector('.sidebar');
    
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
        
        document.addEventListener('click', function(event) {
            if (window.innerWidth <= 1024) {
                if (!menuToggle.contains(event.target) && !sidebar.contains(event.target)) {
                    sidebar.classList.remove('active');
                }
            }
        });
    }
}

// ============================================
// DATE ET HEURE
// ============================================

function updateCurrentDate() {
    const currentDateElement = document.getElementById('currentDate');
    if (currentDateElement) {
        const currentDate = new Date();
        const options = { weekday: 'long', day: 'numeric', month: 'long' };
        currentDateElement.textContent = currentDate.toLocaleDateString('fr-FR', options);
    }
}

// ============================================
// ÉVÉNEMENTS COMMUNS
// ============================================

function initCommonEvents() {
    // Active menu item
    setActiveMenuItem();
    
    // Search functionality
    const searchInputs = document.querySelectorAll('.search-bar input, #employeeSearch');
    searchInputs.forEach(input => {
        input.addEventListener('input', function() {
            console.log('🔍 Recherche:', this.value);
        });
    });
    
    // Notification button
    const notificationBtn = document.querySelector('.notification');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            showNotification('Vous avez 3 notifications non lues', 'info');
        });
    }
    
    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href.length > 1) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });
}

function setActiveMenuItem() {
    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach(item => {
        const href = item.getAttribute('href');
        if (href && href.includes(currentPage)) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// ============================================
// INITIALISATION SPÉCIFIQUE PAR PAGE
// ============================================

function initPageSpecific() {
    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
    
    if (currentPage.includes('employee')) {
        initEmployeePage();
    } else if (currentPage.includes('recrutement')) {
        initRecruitmentPage();
    } else if (currentPage.includes('paie')) {
        initPayrollPage();
    } else if (currentPage.includes('performance')) {
        initPerformancePage();
    } else if (currentPage.includes('dashboard')) {
        initDashboardPage();
    }
}

// ============================================
// PAGE EMPLOYÉS
// ============================================

function initEmployeePage() {
    console.log('📋 Initialisation page Employés');
    
    const employees = [
        { id: 1, name: "Marie Dubois", position: "Chef de projet", department: "IT", email: "marie.dubois@entreprise.com", phone: "+33 6 12 34 56 78", hireDate: "15/03/2020", status: "Actif", avatarColor: "#4CAF50" },
        { id: 2, name: "Thomas Martin", position: "Développeur", department: "IT", email: "thomas.martin@entreprise.com", phone: "+33 6 23 45 67 89", hireDate: "22/06/2021", status: "Actif", avatarColor: "#2196F3" },
        { id: 3, name: "Sophie Bernard", position: "Responsable RH", department: "RH", email: "sophie.bernard@entreprise.com", phone: "+33 6 34 56 78 90", hireDate: "10/01/2019", status: "Actif", avatarColor: "#9C27B0" },
        { id: 4, name: "Jean Petit", position: "Commercial", department: "Ventes", email: "jean.petit@entreprise.com", phone: "+33 6 45 67 89 01", hireDate: "05/11/2022", status: "Actif", avatarColor: "#FF9800" },
        { id: 5, name: "Julie Laurent", position: "Designer UX", department: "Design", email: "julie.laurent@entreprise.com", phone: "+33 6 56 78 90 12", hireDate: "30/08/2023", status: "Actif", avatarColor: "#E91E63" },
        { id: 6, name: "David Moreau", position: "Analyste financier", department: "Finance", email: "david.moreau@entreprise.com", phone: "+33 6 67 89 01 23", hireDate: "14/04/2021", status: "Actif", avatarColor: "#3F51B5" }
    ];
    
    const employeesList = document.getElementById('employeesList');
    if (employeesList) {
        renderEmployees(employees);
    }
    
    const searchInput = document.getElementById('employeeSearch');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const filtered = employees.filter(emp => 
                emp.name.toLowerCase().includes(searchTerm) ||
                emp.position.toLowerCase().includes(searchTerm) ||
                emp.department.toLowerCase().includes(searchTerm)
            );
            renderEmployees(filtered);
        });
    }
    
    window.viewEmployee = (id) => showNotification(`Voir employé #${id}`, 'info');
    window.editEmployee = (id) => showNotification(`Modifier employé #${id}`, 'info');
    window.deleteEmployee = (id) => {
        if (confirm('Êtes-vous sûr de vouloir supprimer cet employé ?')) {
            showNotification(`Employé #${id} supprimé`, 'success');
        }
    };
}

function renderEmployees(employees) {
    const container = document.getElementById('employeesList');
    if (!container) return;
    
    container.innerHTML = '';
    
    employees.forEach(employee => {
        const initials = employee.name.split(' ').map(n => n[0]).join('');
        const card = document.createElement('div');
        card.className = 'employee-card';
        card.innerHTML = `
            <div class="employee-header">
                <div class="employee-avatar" style="background: ${employee.avatarColor}">
                    ${initials}
                </div>
                <h3 class="employee-name">${employee.name}</h3>
                <p class="employee-position">${employee.position}</p>
            </div>
            <div class="employee-info">
                <div class="employee-details">
                    <div class="detail-item">
                        <i class="fas fa-building"></i>
                        <span>${employee.department}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-envelope"></i>
                        <span>${employee.email}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-phone"></i>
                        <span>${employee.phone}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-calendar-alt"></i>
                        <span>Emb. ${employee.hireDate}</span>
                    </div>
                </div>
            </div>
            <div class="employee-actions">
                <button class="action-btn" onclick="viewEmployee(${employee.id})">
                    <i class="fas fa-eye"></i> Voir
                </button>
                <button class="action-btn" onclick="editEmployee(${employee.id})">
                    <i class="fas fa-edit"></i> Modifier
                </button>
                <button class="action-btn" onclick="deleteEmployee(${employee.id})">
                    <i class="fas fa-trash"></i> Supprimer
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

// ============================================
// PAGE RECRUTEMENT
// ============================================

function initRecruitmentPage() {
    console.log('📋 Initialisation page Recrutement');
    
    const jobOffers = [
        { id: 1, title: "Développeur Full Stack", department: "IT", location: "Paris, France", type: "CDI", salary: "50-65k €", experience: "3-5 ans", candidates: 42, newCandidates: 5, status: "active", postedDate: "15/03/2024" },
        { id: 2, title: "Responsable Marketing Digital", department: "Marketing", location: "Lyon, France", type: "CDI", salary: "45-55k €", experience: "5-7 ans", candidates: 28, newCandidates: 3, status: "active", postedDate: "22/03/2024" },
        { id: 3, title: "Designer UX/UI", department: "Design", location: "Remote", type: "CDD", salary: "40-50k €", experience: "2-4 ans", candidates: 56, newCandidates: 8, status: "active", postedDate: "10/03/2024" }
    ];
    
    renderJobOffers(jobOffers, 'active');
    
    // Tabs
    document.querySelectorAll('.tab-btn').forEach(button => {
        button.addEventListener('click', function() {
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
            
            this.classList.add('active');
            const tabId = this.getAttribute('data-tab');
            const pane = document.getElementById(tabId);
            if (pane) pane.classList.add('active');
        });
    });
    
    window.viewJob = (id) => showNotification(`Voir offre #${id}`, 'info');
    window.addNewJob = () => showNotification('Ajouter nouvelle offre', 'info');
}

function renderJobOffers(jobs, status) {
    const filtered = jobs.filter(job => job.status === status);
    const containerId = status === 'active' ? 'activeJobsList' : 'closedJobsList';
    const container = document.getElementById(containerId);
    
    if (!container) return;
    
    container.innerHTML = '';
    
    filtered.forEach(job => {
        const card = document.createElement('div');
        card.className = 'job-card';
        card.innerHTML = `
            <div class="job-header">
                <div>
                    <h3 class="job-title">${job.title}</h3>
                    <p class="job-department">${job.department}</p>
                </div>
                <span class="job-status ${job.status === 'closed' ? 'closed' : ''}">
                    ${job.status === 'active' ? 'Actif' : 'Clôturé'}
                </span>
            </div>
            <div class="job-details">
                <div class="detail-item">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${job.location}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-file-contract"></i>
                    <span>${job.type}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-euro-sign"></i>
                    <span>${job.salary}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-briefcase"></i>
                    <span>${job.experience}</span>
                </div>
            </div>
            <div class="job-stats">
                <div class="applicants">
                    <i class="fas fa-users"></i>
                    <span>${job.candidates} candidats</span>
                    ${job.newCandidates > 0 ? `<span class="new-applicants">+${job.newCandidates}</span>` : ''}
                </div>
                <button class="action-btn" onclick="viewJob(${job.id})">
                    <i class="fas fa-eye"></i> Voir
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

// ============================================
// PAGE PAIE
// ============================================

function initPayrollPage() {
    console.log('💰 Initialisation page Paie');
    
    const payrollData = [
        { employee: "Marie Dubois", department: "IT", grossSalary: 4500, taxes: 1665, netSalary: 2835, status: "paid" },
        { employee: "Thomas Martin", department: "IT", grossSalary: 4200, taxes: 1554, netSalary: 2646, status: "paid" },
        { employee: "Sophie Bernard", department: "RH", grossSalary: 5200, taxes: 1924, netSalary: 3276, status: "paid" }
    ];
    
    renderPayrollTable(payrollData);
    
    window.viewPayslip = (name) => showNotification(`Voir bulletin de ${name}`, 'info');
    window.editSalary = (name) => showNotification(`Modifier salaire de ${name}`, 'info');
    window.exportToExcel = () => showNotification('Export Excel en cours...', 'info');
    window.exportToPDF = () => showNotification('Export PDF en cours...', 'info');
    window.runPayroll = () => showNotification('Traitement de la paie...', 'success');
}

function renderPayrollTable(data) {
    const tbody = document.querySelector('#payrollTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    data.forEach(item => {
        const initials = item.employee.split(' ').map(n => n[0]).join('');
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="employee-cell">
                    <div class="employee-avatar" style="width: 35px; height: 35px; font-size: 0.9rem;">
                        ${initials}
                    </div>
                    <strong>${item.employee}</strong>
                </div>
            </td>
            <td>${item.department}</td>
            <td class="salary-cell">€${item.grossSalary.toLocaleString()}</td>
            <td class="salary-cell">€${item.taxes.toLocaleString()}</td>
            <td class="salary-cell" style="color: var(--success-color);">€${item.netSalary.toLocaleString()}</td>
            <td><span class="status-cell status-${item.status}">Payé</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-sm btn-view" onclick="viewPayslip('${item.employee}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-sm" onclick="editSalary('${item.employee}')">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// ============================================
// PAGE PERFORMANCE
// ============================================

function initPerformancePage() {
    console.log('📈 Initialisation page Performance');
    
    window.viewEvaluation = (name) => showNotification(`Voir évaluation: ${name}`, 'info');
    window.startNewEvaluation = () => showNotification('Nouveau cycle d\'évaluation', 'info');
    window.runPerformanceReport = () => showNotification('Génération du rapport...', 'info');
    window.scheduleEvaluations = () => showNotification('Planifier évaluations', 'info');
}

// ============================================
// PAGE DASHBOARD
// ============================================

function initDashboardPage() {
    console.log('🏠 Initialisation Dashboard');
    // Le dashboard a son propre fichier JS spécifique
}

// ============================================
// UTILITAIRES
// ============================================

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
    const R = Math.max(0, Math.min(255, (num >> 16) - amt));
    const G = Math.max(0, Math.min(255, (num >> 8 & 0x00FF) - amt));
    const B = Math.max(0, Math.min(255, (num & 0x0000FF) - amt));
    
    return "#" + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
    }).format(amount);
}

function formatDate(date) {
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    return new Date(date).toLocaleDateString('fr-FR', options);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Export pour utilisation externe
window.HumanFlowUtils = {
    generateColorFromName,
    darkenColor,
    formatDate,
    formatCurrency,
    showNotification,
    getCurrentUser: () => currentUser,
    getCurrentCompany: () => currentCompany
};