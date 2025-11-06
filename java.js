
/* GESTIÓN DE ESTADO: Variables para controlar el slider */
let currentSlide = 0;        // Índice del slide actual
const slidesData = [];       // Array para almacenar datos de slides  
let isAnimating = false;     // Previene múltiples animaciones simultáneas

/* EVENTO FUNDAMENTAL: Espera a que el DOM esté completamente cargado */
/* IMPORTANTE: Evita errores al tratar de manipular elementos que no existen aún */
document.addEventListener('DOMContentLoaded', function() {
    // INICIALIZACIÓN: Se ejecutan todas las funciones al cargar la página
    initMobileMenu();        // Menú hamburguesa responsive
    initProjectSlider();     // Carousel de proyectos  
    initProjectFilters();    // Filtros dinámicos de proyectos
    initFormValidation();    // Validación de formulario en tiempo real
    initFAQ();              // Acordeón de preguntas frecuentes
    initScrollAnimations();  // Animaciones al hacer scroll
    initSkillBars();        // Barras de progreso de habilidades
    
    console.log('Portfolio JavaScript inicializado correctamente');
});

// ===== MENÚ MÓVIL =====
function initMobileMenu() {
    const navToggle = document.querySelector('.nav-toggle');  // Botón hamburguesa
    const navList = document.querySelector('.nav-list');      // Lista de navegación
    const navLinks = document.querySelectorAll('.nav-link');  // Enlaces individuales
    
    if (!navToggle || !navList) return;
    
    // Toggle del menú
    navToggle.addEventListener('click', function() {
        const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
        
        // Cambiar estado
        navToggle.setAttribute('aria-expanded', !isExpanded);
        navList.classList.toggle('active');
        
        // Bloquear scroll del body cuando el menú está abierto
        document.body.style.overflow = !isExpanded ? 'hidden' : '';
        
        // Anunciar el cambio a lectores de pantalla
        const announcement = !isExpanded ? 'Menú abierto' : 'Menú cerrado';
        announceToScreenReader(announcement);
    });
    
    // Cerrar menú al hacer clic en un enlace
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navToggle.setAttribute('aria-expanded', 'false');
            navList.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
    
    // Cerrar menú al presionar Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && navList.classList.contains('active')) {
            navToggle.setAttribute('aria-expanded', 'false');
            navList.classList.remove('active');
            document.body.style.overflow = '';
            navToggle.focus();
        }
    });
    
    // Cerrar menú al cambiar tamaño de ventana (responsive)
    window.addEventListener('resize', function() {
        if (window.innerWidth >= 768) {
            navToggle.setAttribute('aria-expanded', 'false');
            navList.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

// ===== SLIDER DE PROYECTOS =====
function initProjectSlider() {
    const sliderContainer = document.querySelector('.slider-container');
    const slides = document.querySelectorAll('.project-slide');
    const prevBtn = document.querySelector('.slider-prev');
    const nextBtn = document.querySelector('.slider-next');
    const dots = document.querySelectorAll('.dot');
    
    if (!sliderContainer || slides.length === 0) return;
    
    // Guardar datos de slides
    slides.forEach((slide, index) => {
        slidesData.push({
            element: slide,
            index: index
        });
    });
    
    // Navegación con botones
    if (prevBtn) {
        prevBtn.addEventListener('click', () => previousSlide());
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => nextSlide());
    }
    
    // Navegación con dots
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => goToSlide(index));
    });
    
    // Navegación con teclado
    sliderContainer.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            previousSlide();
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            nextSlide();
        }
    });
    
    // Auto-play (opcional)
    let autoplayInterval;
    
    function startAutoplay() {
        autoplayInterval = setInterval(() => {
            nextSlide();
        }, 5000); // Cambiar cada 5 segundos
    }
    
    function stopAutoplay() {
        clearInterval(autoplayInterval);
    }
    
    // Pausar autoplay en hover o focus
    sliderContainer.addEventListener('mouseenter', stopAutoplay);
    sliderContainer.addEventListener('mouseleave', startAutoplay);
    sliderContainer.addEventListener('focusin', stopAutoplay);
    sliderContainer.addEventListener('focusout', startAutoplay);
    
    // Iniciar autoplay
    startAutoplay();
    
    // Funciones de navegación
    function nextSlide() {
        if (isAnimating) return;
        currentSlide = (currentSlide + 1) % slides.length;
        updateSlider();
    }
    
    function previousSlide() {
        if (isAnimating) return;
        currentSlide = currentSlide === 0 ? slides.length - 1 : currentSlide - 1;
        updateSlider();
    }
    
    function goToSlide(index) {
        if (isAnimating || index === currentSlide) return;
        currentSlide = index;
        updateSlider();
    }
    
    function updateSlider() {
        isAnimating = true;
        
        // Actualizar slides
        slides.forEach((slide, index) => {
            slide.classList.toggle('active', index === currentSlide);
        });
        
        // Actualizar dots
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentSlide);
            dot.setAttribute('aria-label', `Ir al proyecto ${index + 1}${index === currentSlide ? ' (actual)' : ''}`);
        });
        
        // Anunciar cambio para accesibilidad
        const slideTitle = slides[currentSlide]?.querySelector('h3')?.textContent || `Proyecto ${currentSlide + 1}`;
        announceToScreenReader(`Mostrando ${slideTitle}`);
        
        // Reset animación
        setTimeout(() => {
            isAnimating = false;
        }, 300);
    }
    
    // Inicializar primer slide
    updateSlider();
}

// ===== FILTROS DE PROYECTOS =====
function initProjectFilters() {
    const filterTabs = document.querySelectorAll('.filter-tab');
    const projectCards = document.querySelectorAll('.project-card');
    
    if (filterTabs.length === 0 || projectCards.length === 0) return;
    
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Actualizar tabs activos
            filterTabs.forEach(t => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
            });
            
            this.classList.add('active');
            this.setAttribute('aria-selected', 'true');
            
            // Filtrar proyectos
            filterProjects(filter);
            
            // Anunciar resultado
            const visibleCount = document.querySelectorAll('.project-card:not(.hidden)').length;
            announceToScreenReader(`Mostrando ${visibleCount} proyectos`);
        });
    });
    
    function filterProjects(filter) {
        projectCards.forEach(card => {
            const categories = card.getAttribute('data-category') || '';
            const shouldShow = filter === 'all' || categories.includes(filter);
            
            if (shouldShow) {
                card.classList.remove('hidden');
                card.style.display = 'block';
                // Animación de entrada
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 100);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.classList.add('hidden');
                    card.style.display = 'none';
                }, 300);
            }
        });
    }
}

// ===== VALIDACIÓN DE FORMULARIO =====
/* FUNCIONALIDAD AVANZADA: Validación en tiempo real sin librerías externas */
/* EXPLICACIÓN: Sistema completo de validación con RegEx y feedback visual */
function initFormValidation() {
    const form = document.getElementById('contactForm');
    if (!form) return;  // Guard clause: si no existe el formulario, salir
    
    // CONFIGURACIÓN: Objeto con todas las reglas de validación
    /* TÉCNICA: Cada campo tiene un array de reglas con test y mensaje */
    const formFields = {
        nombre: {
            element: document.getElementById('nombre'),
            rules: [
                // VALIDACIÓN BÁSICA: Campo obligatorio
                { test: (val) => val.trim().length > 0, message: 'El nombre es obligatorio' },
                // VALIDACIÓN DE LONGITUD: Mínimo 2 caracteres
                { test: (val) => val.trim().length >= 2, message: 'El nombre debe tener al menos 2 caracteres' },
                // REGEX: Solo permite letras, tildes y espacios
                { test: (val) => /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(val), message: 'El nombre solo puede contener letras' }
            ]
        },
        email: {
            element: document.getElementById('email'),
            rules: [
                { test: (val) => val.trim().length > 0, message: 'El email es obligatorio' },
                // REGEX IMPORTANTE: Validación de formato de email
                { test: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), message: 'Ingresa un email válido' }
            ]
        },
        telefono: {
            element: document.getElementById('telefono'),
            rules: [
                // VALIDACIÓN CONDICIONAL: Campo opcional pero con formato específico
                { test: (val) => val === '' || /^[\d\s\-\+\(\)]+$/.test(val), message: 'Formato de teléfono inválido' }
            ]
        },
        asunto: {
            element: document.getElementById('asunto'),
            rules: [
                { test: (val) => val !== '', message: 'Selecciona un asunto' }
            ]
        },
        mensaje: {
            element: document.getElementById('mensaje'),
            rules: [
                { test: (val) => val.trim().length > 0, message: 'El mensaje es obligatorio' },
                { test: (val) => val.trim().length >= 10, message: 'El mensaje debe tener al menos 10 caracteres' },
                { test: (val) => val.trim().length <= 1000, message: 'El mensaje no puede superar los 1000 caracteres' }
            ]
        },
        politicas: {
            element: document.getElementById('politicas'),
            rules: [
                { test: (el) => el.checked, message: 'Debes aceptar la política de privacidad' }
            ]
        }
    };
    
    // Validación en tiempo real
    Object.keys(formFields).forEach(fieldName => {
        const field = formFields[fieldName];
        if (!field.element) return;
        
        field.element.addEventListener('blur', () => validateField(fieldName));
        field.element.addEventListener('input', () => {
            if (field.element.classList.contains('error')) {
                validateField(fieldName);
            }
        });
    });
    
    // Validación al enviar
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        let isValid = true;
        
        // Validar todos los campos
        Object.keys(formFields).forEach(fieldName => {
            if (!validateField(fieldName)) {
                isValid = false;
            }
        });
        
        if (isValid) {
            submitForm();
        } else {
            // Enfocar el primer campo con error
            const firstError = form.querySelector('.error');
            if (firstError) {
                firstError.focus();
                announceToScreenReader('Hay errores en el formulario. Por favor, corrígelos.');
            }
        }
    });
    
    // Reset del formulario
    const resetBtn = form.querySelector('button[type="reset"]');
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            setTimeout(() => {
                clearAllErrors();
                announceToScreenReader('Formulario limpiado');
            }, 100);
        });
    }
    
    function validateField(fieldName) {
        const field = formFields[fieldName];
        if (!field || !field.element) return true;
        
        const value = field.element.type === 'checkbox' ? field.element : field.element.value;
        const errorElement = document.getElementById(`${fieldName}-error`);
        
        // Ejecutar todas las reglas
        for (let rule of field.rules) {
            if (!rule.test(value)) {
                showError(field.element, errorElement, rule.message);
                return false;
            }
        }
        
        // Si llega aquí, no hay errores
        clearError(field.element, errorElement);
        return true;
    }
    
    function showError(element, errorElement, message) {
        element.classList.add('error');
        element.setAttribute('aria-invalid', 'true');
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }
    
    function clearError(element, errorElement) {
        element.classList.remove('error');
        element.setAttribute('aria-invalid', 'false');
        
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
    }
    
    function clearAllErrors() {
        Object.keys(formFields).forEach(fieldName => {
            const field = formFields[fieldName];
            const errorElement = document.getElementById(`${fieldName}-error`);
            clearError(field.element, errorElement);
        });
    }
    
    function submitForm() {
        const submitBtn = form.querySelector('button[type="submit"]');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoading = submitBtn.querySelector('.btn-loading');
        
        // Estado de carga
        submitBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline';
        
        // Simular envío (en un caso real, aquí irían los datos al servidor)
        setTimeout(() => {
            // Mostrar mensaje de éxito
            form.style.display = 'none';
            const successElement = document.getElementById('formSuccess');
            if (successElement) {
                successElement.style.display = 'block';
                successElement.focus();
                announceToScreenReader('Mensaje enviado exitosamente');
            }
        }, 2000);
    }
}

// ===== FAQ ACORDEÓN =====
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        
        if (!question || !answer) return;
        
        question.addEventListener('click', function() {
            const isExpanded = this.getAttribute('aria-expanded') === 'true';
            
            // Cerrar otros FAQs
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    const otherQuestion = otherItem.querySelector('.faq-question');
                    const otherAnswer = otherItem.querySelector('.faq-answer');
                    
                    if (otherQuestion && otherAnswer) {
                        otherQuestion.setAttribute('aria-expanded', 'false');
                        otherItem.classList.remove('active');
                    }
                }
            });
            
            // Toggle actual
            this.setAttribute('aria-expanded', !isExpanded);
            item.classList.toggle('active');
            
            // Anunciar cambio
            const questionText = this.textContent.trim();
            announceToScreenReader(`${questionText} ${!isExpanded ? 'expandido' : 'contraído'}`);
        });
    });
}

// ===== ANIMACIONES DE SCROLL =====
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.section-title, .project-card, .skill-category, .timeline-item');
    
    // Agregar clase para animaciones
    animatedElements.forEach(el => {
        el.classList.add('fade-in');
    });
    
    // Configurar Intersection Observer
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observar elementos
    animatedElements.forEach(el => {
        observer.observe(el);
    });
}

// ===== BARRAS DE HABILIDADES =====
function initSkillBars() {
    const skillBars = document.querySelectorAll('.skill-progress');
    
    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const skillLevel = entry.target.getAttribute('data-skill');
                entry.target.style.width = skillLevel + '%';
                skillObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    skillBars.forEach(bar => {
        skillObserver.observe(bar);
    });
}

// ===== UTILIDADES =====

// Función para anuncios a lectores de pantalla
function announceToScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    setTimeout(() => {
        document.body.removeChild(announcement);
    }, 1000);
}

// Debounce para optimizar eventos
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Smooth scroll para navegación interna
function smoothScrollTo(targetId) {
    const target = document.getElementById(targetId);
    if (target) {
        const headerHeight = document.querySelector('.header').offsetHeight;
        const targetPosition = target.offsetTop - headerHeight - 20;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}


// Scroll suave para enlaces internos
document.addEventListener('click', function(e) {
    const link = e.target.closest('a[href^="#"]');
    if (link) {
        e.preventDefault();
        const targetId = link.getAttribute('href').slice(1);
        smoothScrollTo(targetId);
    }
});

// Optimizar resize events
window.addEventListener('resize', debounce(() => {
    // Recalcular elementos si es necesario
}, 250));

// ===== MANEJO DE ERRORES =====
window.addEventListener('error', function(e) {
    console.error('Error en el portfolio:', e.error);
});

// ===== PERFORMANCE =====
// Precargar imágenes importantes
function preloadImages() {
    const importantImages = [
        'img/profile.jpg',
        'img/proyecto1.png',
        'img/proyecto2.png',
        'img/proyecto5.png'
    ];
    
    importantImages.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}

// Ejecutar cuando la página esté lista
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', preloadImages);
} else {
    preloadImages();
}