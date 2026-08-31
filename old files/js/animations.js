// Advanced Animations for Mystique Boutique

document.addEventListener('DOMContentLoaded', () => {
    initPageTransitions();
    initParallax();
});

// Smooth Page Transitions
function initPageTransitions() {
    const overlay = document.querySelector('.page-transition');
    if (!overlay) return;

    const links = document.querySelectorAll('a:not([target="_blank"]):not([href^="#"]):not([href^="javascript"])');

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (!href || href === '' || href === '#') return;

            e.preventDefault();
            overlay.classList.add('active');

            setTimeout(() => {
                window.location.href = href;
            }, 800);
        });
    });

    // Remove overlay on load
    window.addEventListener('load', () => {
        overlay.classList.remove('active');
    });
    
    // Explicitly handle if load event already fired
    if (document.readyState === 'complete') {
        overlay.classList.remove('active');
    }
}

// Parallax Effect for Hero and Story Images
function initParallax() {
    window.addEventListener('scroll', () => {
        const scroll = window.pageYOffset;
        
        // Hero Parallax
        const heroImg = document.querySelector('.hero-image');
        if (heroImg) {
            heroImg.style.transform = `translateY(${scroll * 0.4}px) scale(1.1)`;
        }

        // Section Backgrounds
        const glassSections = document.querySelectorAll('.glass');
        glassSections.forEach(section => {
            const speed = 0.2;
            const rect = section.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                const yPos = -(scroll * speed);
                section.style.backgroundPosition = `50% ${yPos}px`;
            }
        });
    });
}

// Floating Decorative Elements (Gold Petals/Dots)
function createFloatingDecor() {
    const container = document.body;
    for (let i = 0; i < 15; i++) {
        const decor = document.createElement('div');
        decor.className = 'float-dot';
        decor.style.left = `${Math.random() * 100}vw`;
        decor.style.top = `${Math.random() * 100}vh`;
        decor.style.animationDelay = `${Math.random() * 5}s`;
        decor.style.width = `${Math.random() * 5 + 2}px`;
        decor.style.height = decor.style.width;
        container.appendChild(decor);
    }
}

createFloatingDecor();
