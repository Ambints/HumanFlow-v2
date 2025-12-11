// Attendre que le DOM soit chargé
document.addEventListener('DOMContentLoaded', function() {
    
    // ==========================================
    // Gestion du changement de thème
    // ==========================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    const body = document.body;
    
    // Vérifier si un thème est déjà enregistré dans le localStorage
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    // Appliquer le thème sauvegardé
    if (savedTheme === 'dark') {
        body.classList.remove('light-mode');
        body.classList.add('dark-mode');
    }
    
    // Gestionnaire d'événement pour le bouton de bascule
    themeToggleBtn.addEventListener('click', function() {
        if (body.classList.contains('light-mode')) {
            // Passer en mode sombre
            body.classList.remove('light-mode');
            body.classList.add('dark-mode');
            localStorage.setItem('theme', 'dark');
        } else {
            // Passer en mode clair
            body.classList.remove('dark-mode');
            body.classList.add('light-mode');
            localStorage.setItem('theme', 'light');
        }
    });
    
    // ==========================================
    // Menu mobile
    // ==========================================
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const navLinks = document.getElementById('nav-links');
    
    mobileMenuToggle.addEventListener('click', function() {
        this.classList.toggle('active');
        navLinks.classList.toggle('active');
    });
    
    // Fermer le menu mobile quand on clique sur un lien
    const navLinkItems = document.querySelectorAll('.nav-link');
    navLinkItems.forEach(link => {
        link.addEventListener('click', function() {
            mobileMenuToggle.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });
    
    // Fermer le menu mobile si on clique en dehors
    document.addEventListener('click', function(event) {
        const isClickInsideNav = navLinks.contains(event.target);
        const isClickOnToggle = mobileMenuToggle.contains(event.target);
        
        if (!isClickInsideNav && !isClickOnToggle && navLinks.classList.contains('active')) {
            mobileMenuToggle.classList.remove('active');
            navLinks.classList.remove('active');
        }
    });
    
    // ==========================================
    // Header au scroll
    // ==========================================
    const header = document.querySelector('.header');
    let lastScroll = 0;
    
    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        lastScroll = currentScroll;
    });
    
    // ==========================================
    // Animations au scroll (Intersection Observer)
    // ==========================================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
                entry.target.style.opacity = '1';
            }
        });
    }, observerOptions);
    
    // Observer tous les éléments avec les classes d'animation
    const animatedElements = document.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right, .benefit-item');
    animatedElements.forEach(el => {
        el.style.animationPlayState = 'paused';
        observer.observe(el);
    });
    
    // ==========================================
    // Animation des cartes de fonctionnalités
    // ==========================================
    const featureCards = document.querySelectorAll('.feature-card');
    
    const cardObserver = new IntersectionObserver(function(entries) {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.animationPlayState = 'running';
                    entry.target.style.opacity = '1';
                }, index * 100);
            }
        });
    }, observerOptions);
    
    featureCards.forEach(card => {
        card.style.animationPlayState = 'paused';
        cardObserver.observe(card);
    });
    
    // ==========================================
    // Smooth scroll pour les liens d'ancrage
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Ne pas empêcher le comportement par défaut si c'est juste "#"
            if (href === '#') {
                e.preventDefault();
                return;
            }
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // ==========================================
    // Parallax effect pour le hero
    // ==========================================
    const heroSection = document.querySelector('.hero');
    const heroContent = document.querySelector('.hero-content');
    
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const heroHeight = heroSection.offsetHeight;
        
        if (scrolled < heroHeight) {
            const parallaxSpeed = 0.5;
            heroContent.style.transform = `translateY(${scrolled * parallaxSpeed}px)`;
            heroContent.style.opacity = 1 - (scrolled / heroHeight) * 0.5;
        }
    });
    
    // ==========================================
    // Animation du compteur pour les stats
    // ==========================================
    function animateCounter(element, target, duration = 2000) {
        const start = 0;
        const increment = target / (duration / 16);
        let current = start;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = target;
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current);
            }
        }, 16);
    }
    
    // Observer pour les cartes de statistiques
    const statsCards = document.querySelectorAll('.stats-card h3');
    const statsObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.animated) {
                const text = entry.target.textContent;
                
                // Extraire le nombre si c'est un format comme "8h" ou "500+"
                const match = text.match(/\d+/);
                if (match) {
                    const number = parseInt(match[0]);
                    entry.target.textContent = '0';
                    
                    setTimeout(() => {
                        let current = 0;
                        const increment = number / 50;
                        const timer = setInterval(() => {
                            current += increment;
                            if (current >= number) {
                                entry.target.textContent = text;
                                clearInterval(timer);
                            } else {
                                const currentNum = Math.floor(current);
                                entry.target.textContent = text.replace(/\d+/, currentNum);
                            }
                        }, 30);
                    }, 300);
                    
                    entry.target.dataset.animated = 'true';
                }
            }
        });
    }, { threshold: 0.5 });
    
    statsCards.forEach(card => statsObserver.observe(card));
    
    // ==========================================
    // Effet de particules au survol des boutons
    // ==========================================
    const buttons = document.querySelectorAll('.primary-btn');
    
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const ripple = document.createElement('span');
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
    
    // ==========================================
    // Cacher le scroll indicator après scroll
    // ==========================================
    const scrollIndicator = document.querySelector('.scroll-indicator');
    
    if (scrollIndicator) {
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 300) {
                scrollIndicator.style.opacity = '0';
                scrollIndicator.style.pointerEvents = 'none';
            } else {
                scrollIndicator.style.opacity = '0.7';
                scrollIndicator.style.pointerEvents = 'auto';
            }
        });
    }
    
    // ==========================================
    // Animation des icônes au survol
    // ==========================================
    const featureIcons = document.querySelectorAll('.feature-icon i');
    
    featureIcons.forEach(icon => {
        const parent = icon.closest('.feature-card');
        
        parent.addEventListener('mouseenter', function() {
            icon.style.animation = 'none';
            setTimeout(() => {
                icon.style.animation = '';
            }, 10);
        });
    });
    
    // ==========================================
    // Préchargement des animations
    // ==========================================
    window.addEventListener('load', function() {
        document.body.classList.add('loaded');
        
        // Déclencher les animations de la section hero
        const heroElements = document.querySelectorAll('.hero .fade-in-up, .hero .fade-in-right');
        heroElements.forEach((el, index) => {
            setTimeout(() => {
                el.style.animationPlayState = 'running';
                el.style.opacity = '1';
            }, index * 200);
        });
    });
    
    // ==========================================
    // Performance: Réduire les animations sur mobile
    // ==========================================
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    
    function handleMobileAnimations(e) {
        if (e.matches) {
            // Sur mobile, simplifier certaines animations
            document.querySelectorAll('.floating-card, .stats-card').forEach(el => {
                el.style.animation = 'none';
            });
        } else {
            // Sur desktop, restaurer les animations
            document.querySelectorAll('.floating-card, .stats-card').forEach(el => {
                el.style.animation = '';
            });
        }
    }
    
    mediaQuery.addListener(handleMobileAnimations);
    handleMobileAnimations(mediaQuery);
    
    // ==========================================
    // Easter egg: Konami Code
    // ==========================================
    let konamiCode = [];
    const konamiPattern = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    
    document.addEventListener('keydown', function(e) {
        konamiCode.push(e.key);
        konamiCode = konamiCode.slice(-10);
        
        if (konamiCode.join(',') === konamiPattern.join(',')) {
            // Effet spécial quand le code Konami est entré
            document.body.style.animation = 'rainbow 2s linear infinite';
            
            setTimeout(() => {
                document.body.style.animation = '';
            }, 5000);
            
            konamiCode = [];
        }
    });
    
    console.log('%c🎉 HumanFlow - Site web développé avec passion!', 'color: #7DA0CA; font-size: 20px; font-weight: bold;');
    console.log('%cVous êtes curieux? Essayez le code Konami! ⬆️⬆️⬇️⬇️⬅️➡️⬅️➡️BA', 'color: #548383; font-size: 14px;');
});

// ==========================================
// Animation CSS pour l'easter egg
// ==========================================
const style = document.createElement('style');
style.textContent = `
    @keyframes rainbow {
        0% { filter: hue-rotate(0deg); }
        100% { filter: hue-rotate(360deg); }
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        width: 20px;
        height: 20px;
        animation: ripple-animation 0.6s ease-out;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);