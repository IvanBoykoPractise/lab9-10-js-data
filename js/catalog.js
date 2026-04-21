document.addEventListener('DOMContentLoaded', async () => {
    // Елементи інтерфейсу
    const grid = document.getElementById('catalog-grid');
    const loader = document.getElementById('loader');
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const sortSelect = document.getElementById('sortSelect');
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    const emptyMsg = document.getElementById('empty-msg');

    let allItems = []; // Тут зберігаємо всі дані з JSON
    let filteredItems = []; // Тут — те, що пройшло через фільтри
    let visibleCount = 4; // Скільки карток показуємо спочатку

    // --- 1. ЗАВАНТАЖЕННЯ ДАНИХ ---
    async function fetchData() {
        try {
            loader.style.display = 'block';
            // Шлях "../data/items.json", бо скрипт запускається зі сторінки в папці pages/
            const response = await fetch('../data/items.json'); 
            
            if (!response.ok) throw new Error('Файл даних не знайдено');
            
            allItems = await response.json();
            applyFilters(); // Після завантаження одразу фільтруємо і малюємо
        } catch (err) {
            grid.innerHTML = `<p style="color:red; text-align:center;">Помилка: ${err.message}</p>`;
        } finally {
            loader.style.display = 'none';
        }
    }

    // --- 2. ФІЛЬТРАЦІЯ ТА СОРТУВАННЯ ---
    function applyFilters() {
        const query = searchInput.value.toLowerCase();
        const category = categoryFilter.value;
        const sortBy = sortSelect.value;

        // Фільтруємо за пошуком та категорією
        filteredItems = allItems.filter(item => {
            const matchesQuery = item.title.toLowerCase().includes(query) || 
                                 item.description.toLowerCase().includes(query);
            const matchesCat = category === 'all' || item.category === category;
            return matchesQuery && matchesCat;
        });

        // Сортуємо
        if (sortBy === 'price-asc') {
            filteredItems.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'price-desc') {
            filteredItems.sort((a, b) => b.price - a.price);
        } else if (sortBy === 'title-az') {
            filteredItems.sort((a, b) => a.title.localeCompare(b.title));
        }

        visibleCount = 4; // Скидаємо лічильник "Показати ще" при кожному новому пошуку
        render();
    }

    // --- 3. РЕНДЕРИНГ (ВИВІД НА ЕКРАН) ---
    function render() {
        grid.innerHTML = '';
        
        // Беремо тільки частину масиву (для пагінації)
        const itemsToDisplay = filteredItems.slice(0, visibleCount);

        if (itemsToDisplay.length === 0) {
            emptyMsg.style.display = 'block';
            loadMoreBtn.style.display = 'none';
        } else {
            emptyMsg.style.display = 'none';
            
            itemsToDisplay.forEach(item => {
                const isFav = getFavorites().includes(item.id.toString());
                const card = document.createElement('div');
                card.className = 'project-card';
                card.innerHTML = `
                    <div class="card-img">
                        <img src="../${item.image}" alt="${item.title}">
                    </div>
                    <div class="card-info">
                        <span class="category-badge">${item.category}</span>
                        <h3>${item.title}</h3>
                        <p>${item.description}</p>
                        <div class="card-footer">
                            <span class="price">${item.price} грн</span>
                            <button class="fav-btn ${isFav ? 'active' : ''}" data-id="${item.id}">
                                ${isFav ? '❤️' : '🤍'}
                            </button>
                        </div>
                    </div>
                `;
                grid.appendChild(card);
            });

            // Показуємо кнопку "Ще", тільки якщо є що показувати далі
            loadMoreBtn.style.display = visibleCount < filteredItems.length ? 'block' : 'none';
        }
    }

    // --- 4. ОБРОБНИКИ ПОДІЙ ---
    searchInput.addEventListener('input', applyFilters);
    categoryFilter.addEventListener('change', applyFilters);
    sortSelect.addEventListener('change', applyFilters);

    loadMoreBtn.addEventListener('click', () => {
        visibleCount += 4; // Додаємо ще 4 картки
        render();
    });

    // Делегування подій для кнопок "Обране"
    grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.fav-btn');
        if (btn) {
            const id = btn.dataset.id;
            const favs = toggleFavorite(id);
            btn.classList.toggle('active');
            btn.innerHTML = favs.includes(id) ? '❤️' : '🤍';
        }
    });

    // Запускаємо все
    await fetchData();
});

// --- ФУНКЦІЇ LOCALSTORAGE (ПОЗА ОСНОВНИМ БЛОКОМ) ---
function getFavorites() {
    return JSON.parse(localStorage.getItem('user_favs') || '[]');
}

function toggleFavorite(id) {
    let favs = getFavorites();
    if (favs.includes(id)) {
        favs = favs.filter(fId => fId !== id);
    } else {
        favs.push(id);
    }
    localStorage.setItem('user_favs', JSON.stringify(favs));
    return favs;
}