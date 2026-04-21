/**
 * ПРАКТИЧНА РОБОТА №7-8
 * Основний файл логіки сайту (Виправлений)
 */

// 1. ГОЛОВНИЙ ІНІЦІАЛІЗАТОР
document.addEventListener('DOMContentLoaded', () => {
    console.log("Система активована: JavaScript завантажено.");

    // Виклик усіх функцій
    initCurrentYear();    // Пункт 5
    initActiveNav();      // Пункт 2
    initMenuToggle();     // Пункт 3
    initThemeToggle();    // Пункт 4
    initBackToTop();      // Пункт 5
    initAccordion();      // Пункт 6
    initFilters();        // Пункт 7
    initModal();          // Пункт 8
    initContactForm();    // Пункти 9 та 10
});

// --- ПУНКТ 2: Підсвічування активної сторінки ---
function initActiveNav() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-menu a');

    navLinks.forEach(link => {
        // Отримуємо повний шлях з атрибута href
        const linkPath = new URL(link.href).pathname;
        
        // Перевіряємо, чи збігається шлях або чи це головна сторінка
        if (currentPath === linkPath || (currentPath.endsWith('/') && linkPath.endsWith('index.html'))) {
            link.classList.add('is-active');
        } else {
            link.classList.remove('is-active');
        }
    });
}

// --- ПУНКТ 3: Мобільне меню (Бургер) ---
function initMenuToggle() {
    const burger = document.querySelector('.burger-menu');
    const menu = document.querySelector('.nav-menu');
    if (!burger || !menu) return;

    burger.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('is-open');
        burger.setAttribute('aria-expanded', isOpen);
    });
}

// --- ПУНКТ 4: Темна тема ---
function initThemeToggle() {
    const themeBtn = document.querySelector('.theme-toggle');
    if (!themeBtn) return;

    const savedTheme = localStorage.getItem('siteTheme');
    
    // Встановлюємо тему при завантаженні
    if (savedTheme === 'dark') {
        document.body.classList.add('theme-dark');
        themeBtn.textContent = '☀️';
    }

    themeBtn.addEventListener('click', () => {
        const isDark = document.body.classList.toggle('theme-dark');
        localStorage.setItem('siteTheme', isDark ? 'dark' : 'light');
        themeBtn.textContent = isDark ? '☀️' : '🌙';
    });
}

// --- ПУНКТ 5: Рік та Кнопка "Вгору" ---
function initCurrentYear() {
    const yearSpan = document.querySelector('#current-year');
    if (yearSpan) yearSpan.textContent = new Date().getFullYear();
}

function initBackToTop() {
    const btn = document.querySelector('#back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        // Показуємо кнопку, якщо прокрутили більше 300px
        btn.style.display = window.scrollY > 300 ? 'flex' : 'none';
    });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// --- ПУНКТ 6: Акордеон ---
function initAccordion() {
    const headers = document.querySelectorAll('.accordion-header');
    headers.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            
            // Закриваємо інші відкриті секції (опціонально)
            // document.querySelectorAll('.accordion-item').forEach(i => {
            //    if (i !== item) i.classList.remove('is-active');
            // });

            item.classList.toggle('is-active');
        });
    });
}

// --- ПУНКТ 7: Фільтрація карток/рядків ---
function initFilters() {
    const searchInput = document.querySelector('#search-input');
    const cards = document.querySelectorAll('.project-card');
    if (!searchInput || cards.length === 0) return;

    searchInput.addEventListener('input', () => {
        const text = searchInput.value.toLowerCase().trim();
        cards.forEach(card => {
            const content = card.textContent.toLowerCase();
            card.style.display = content.includes(text) ? '' : 'none';
        });
    });
}

// --- ПУНКТ 8: Модальне вікно ---
function initModal() {
    const modal = document.querySelector('#modal');
    const openBtns = document.querySelectorAll('.open-modal');
    const closeBtn = document.querySelector('.close-modal');
    if (!modal) return;

    openBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            modal.hidden = false;
        });
    });

    closeBtn?.addEventListener('click', () => modal.hidden = true);
    
    // Закриття при кліку на фон (overlay)
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.hidden = true;
    });
}

// --- ПУНКТИ 9 ТА 10: Форма (Валідація + Чернетка) ---
function initContactForm() {
    const form = document.querySelector('#contact-form');
    if (!form) return;

    const draftKey = 'contactDraft';
    const textarea = form.querySelector('textarea');
    const counter = document.querySelector('#char-counter');

    // 1. Відновлення чернетки
    const saved = JSON.parse(localStorage.getItem(draftKey) || '{}');
    Object.keys(saved).forEach(key => {
        if (form[key]) form[key].value = saved[key];
    });
    
    // Оновлюємо лічильник при завантаженні, якщо є текст
    if (textarea && counter) {
        counter.textContent = `Символів: ${textarea.value.length}`;
    }

    // 2. Збереження чернетки та лічильник
    form.addEventListener('input', () => {
        const data = Object.fromEntries(new FormData(form));
        localStorage.setItem(draftKey, JSON.stringify(data));
        
        if (textarea && counter) {
            counter.textContent = `Символів: ${textarea.value.length}`;
        }
    });

    // 3. Обробка Submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Валідація імені
        if (form.username && form.username.value.trim().length < 2) {
            alert("Ім'я занадто коротке!");
            return;
        }

        const formData = new FormData(form);
        const results = Object.fromEntries(formData.entries());

        // Показуємо результат
        const resultBlock = document.querySelector('#form-result');
        if (resultBlock) {
            resultBlock.innerHTML = `<h4>Дякуємо, ${results.username || 'користувачу'}!</h4><p>Дані успішно зібрано (імітація).</p>`;
            resultBlock.hidden = false;
            resultBlock.style.display = 'block';
        }

        // Очищення
        localStorage.removeItem(draftKey);
        form.reset();
        if (counter) counter.textContent = 'Символів: 0';
    });
}