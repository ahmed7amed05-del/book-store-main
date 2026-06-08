// books-logic.js – Dynamic rendering, category tabs, search & filtering
document.addEventListener('DOMContentLoaded', () => {

    // ─── Normalize Arabic category name (handles ال prefix, trimming, etc.) ───
    function normalizeCategory(name) {
        if (!name) return '';
        return name.trim();
    }

    // ─── Category Definitions (keys MUST match DB categories.name exactly) ───
    const categories = [
        { key: 'all', label: 'الكل', icon: '📖', color: '#d4af37' },
        { key: 'الروايات', label: 'الروايات', icon: '📚', color: '#e74c3c' },
        { key: 'الكتب الدينية', label: 'الكتب الدينية', icon: '🕋', color: '#27ae60' },
        { key: 'تنمية بشرية', label: 'تنمية بشرية', icon: '🎯', color: '#f39c12' },
        { key: 'التاريخ', label: 'التاريخ', icon: '⏳', color: '#8e44ad' },
        { key: 'العلوم', label: 'العلوم', icon: '🧠', color: '#2980b9' },
        { key: 'الأدب والشعر', label: 'الأدب والشعر', icon: '✒️', color: '#e67e22' }
    ];

    let activeCategory = 'all';

    // ─── DOM References ───
    const categoryTabsContainer = document.getElementById('category-tabs');
    const booksGrid = document.getElementById('books-grid');
    const searchInput = document.getElementById('search-input');
    const categorySelect = document.getElementById('category-select');
    const priceSelect = document.getElementById('price-select');
    const searchBtn = document.getElementById('search-btn');
    const resultsCount = document.getElementById('results-count');
    const noResults = document.getElementById('no-results');

    // ─── Generate Stars HTML ───
    function generateStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= Math.floor(rating)) {
                stars += '<i class="fas fa-star"></i>';
            } else if (i - 0.5 <= rating) {
                stars += '<i class="fas fa-star-half-alt"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return stars;
    }

    // ─── Create Book Card HTML ───
    function createBookCard(book, delay) {
        // Handle rating (default to 5 if 0 or null)
        const rating = parseFloat(book.rating) || 5;

        // Handle discount calculation
        let currentPrice = parseFloat(book.price);
        let basePrice = parseFloat(book.price);
        let discountLabel = '';

        if (book.discount) {
            let discountValue = book.discount.toString().replace('%', '').trim();
            discountValue = parseFloat(discountValue);

            if (!isNaN(discountValue)) {
                if (book.discount.toString().includes('%')) {
                    currentPrice = basePrice - (basePrice * (discountValue / 100));
                    discountLabel = `${discountValue}%`;
                } else {
                    currentPrice = basePrice - discountValue;
                    discountLabel = `${discountValue} ج.م`;
                }
            }
        }

        const priceDisplay = `${currentPrice.toFixed(2)} ج.م`;
        const basePriceDisplay = `${basePrice.toFixed(2)} ج.م`;
        const discountBadge = discountLabel ? `<div class="book-badge">خصم ${discountLabel}</div>` : '';

        return `
        <div class="col-6 col-md-6 col-lg-3 book-item" data-aos="fade-up" data-aos-delay="${delay}">
            <div class="card book-card h-100 shadow-sm border-0" style="border-radius: 20px; overflow: hidden; transition: all 0.3s ease;">
                <div class="book-img-wrapper position-relative">
                    ${discountBadge}
                    <img src="../${book.image}" alt="${book.title}" loading="lazy">
                    <div class="book-overlay d-flex align-items-center justify-content-center">
                        <a href="book-detail.html?id=${book.id}" class="btn btn-light rounded-pill px-3 py-2 shadow-sm"><i class="fas fa-eye me-1"></i> معاينة</a>
                    </div>
                </div>
                <div class="card-body d-flex flex-column p-3">
                    <h5 class="card-title fw-bold text-dark text-truncate mb-1" title="${book.title}">${book.title}</h5>
                    <p class="text-muted small mb-2"><i class="fas fa-pen-nib me-1"></i>${book.author}</p>
                    <div class="mb-2" style="color: #ffc107; font-size: 0.8rem;">
                        ${generateStars(rating)}
                    </div>
                    <div class="mt-auto">
                        <div class="d-flex align-items-center gap-2 mb-3 flex-wrap">
                            <span class="fw-bold text-primary fs-5">${priceDisplay}</span>
                            ${discountLabel ? `<span class="text-muted text-decoration-line-through small">${basePriceDisplay}</span>` : ''}
                        </div>
                        <div class="d-flex gap-2">
                             <button class="btn btn-sm btn-outline-primary flex-fill btn-add-cart" data-id="${book.id}" title="أضف للسلة" style="border-radius: 10px; height: 40px;"><i class="fas fa-shopping-cart"></i></button>
                             <button class="btn btn-sm btn-outline-danger btn-favorite" data-id="${book.id}" title="أضف للمفضلة" style="border-radius: 10px; width: 40px; height: 40px;"><i class="far fa-heart"></i></button>
                        </div>
                        <a href="book-detail.html?id=${book.id}" class="btn btn-custom w-100 mt-2" style="border-radius: 10px;">التفاصيل</a>
                    </div>
                </div>
            </div>
        </div>`;
    }

    // ─── Attach Card Buttons ───
    function attachCardButtons() {
        // Add to Cart
        document.querySelectorAll('.btn-add-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const id = btn.dataset.id;

                if (getQuantity(id) === 0) {
                    addToCart(id);
                    btn.innerHTML = '<i class="fas fa-check"></i>';
                    btn.classList.remove('btn-outline-primary');
                    btn.classList.add('btn-primary');
                    setTimeout(() => {
                        btn.innerHTML = '<i class="fas fa-shopping-cart"></i>';
                    }, 1500);
                } else {
                    removeFromCart(id);
                    btn.innerHTML = '<i class="fas fa-shopping-cart"></i>';
                    btn.classList.remove('btn-primary');
                    btn.classList.add('btn-outline-primary');
                }
            });

            // Initial state
            const id = btn.dataset.id;
            if (getQuantity(id) > 0) {
                btn.classList.remove('btn-outline-primary');
                btn.classList.add('btn-primary');
            }
        });

        // Favorite
        document.querySelectorAll('.btn-favorite').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const id = btn.dataset.id;
                let fav = JSON.parse(localStorage.getItem('favorites') || '[]');
                if (fav.includes(id)) {
                    fav = fav.filter(i => i !== id);
                    btn.innerHTML = '<i class="far fa-heart"></i>';
                    btn.classList.remove('btn-danger');
                    btn.classList.add('btn-outline-danger');
                } else {
                    fav.push(id);
                    btn.innerHTML = '<i class="fas fa-heart"></i>';
                    btn.classList.remove('btn-outline-danger');
                    btn.classList.add('btn-danger');
                }
                localStorage.setItem('favorites', JSON.stringify(fav));
            });

            // Initial state
            const id = btn.dataset.id;
            let fav = JSON.parse(localStorage.getItem('favorites') || '[]');
            if (fav.includes(id)) {
                btn.innerHTML = '<i class="fas fa-heart"></i>';
                btn.classList.remove('btn-outline-danger');
                btn.classList.add('btn-danger');
            }
        });

        // Read Book
        document.querySelectorAll('.btn-read').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const id = btn.dataset.id;
                window.location.href = `book-detail.html?id=${id}&read=true`;
            });
        });
    }

    let allBooks = [];

    // ─── Fetch Books from API ───
    async function fetchBooks(searchTerm = '', category = 'all', minPrice = null, maxPrice = null) {
        try {
            const url = new URL('../api/books.php', window.location.href);
            if (searchTerm) url.searchParams.append('search', searchTerm);
            if (category && category !== 'all') url.searchParams.append('category', category);
            if (minPrice !== null) url.searchParams.append('min_price', minPrice);
            if (maxPrice !== null) url.searchParams.append('max_price', maxPrice);

            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP fetch failed: ${response.status}`);

            const data = await response.json();
            console.log("Books data received:", data);

            allBooks = Array.isArray(data) ? data : (data ? [data] : []);

            // Check which grid to render to
            const latestGrid = document.getElementById('latest-books-grid');
            if (latestGrid) {
                renderLatestBooks();
            } else if (booksGrid) {
                renderCategoryTabs();
                filterAndRender();
            }
        } catch (error) {
            console.error('Fetch error:', error);
            const errorHtml = `<div class="col-12 text-center py-5 text-danger"><i class="fas fa-exclamation-triangle fa-2x mb-3"></i><p>فشل تحميل الكتب: ${error.message}</p></div>`;
            const grids = [document.getElementById('latest-books-grid'), document.getElementById('books-grid')];
            grids.forEach(g => { if (g) g.innerHTML = errorHtml; });
        }
    }

    // ─── Render Latest Books (for Home Page) ───
    function renderLatestBooks() {
        const grid = document.getElementById('latest-books-grid');
        if (!grid) return;

        if (allBooks.length === 0) {
            grid.innerHTML = '<p class="text-center">لا توجد كتب متاحة حالياً.</p>';
            return;
        }

        // Take latest books
        const latest = Array.isArray(allBooks) ? allBooks.slice(0, 8) : [];
        if (latest.length === 0) {
            grid.innerHTML = '<p class="text-center py-5">لا توجد كتب متاحة حالياً.</p>';
            return;
        }

        grid.innerHTML = latest.map((book, i) => {
            if (!book) return '';
            return createBookCard(book, i * 100);
        }).join('');

        attachCardButtons();
        if (typeof AOS !== 'undefined') AOS.refresh();
    }

    // ─── Render Category Tabs ───
    function renderCategoryTabs() {
        if (!categoryTabsContainer) return;
        let html = '';
        categories.forEach(cat => {
            const count = cat.key === 'all'
                ? allBooks.length
                : allBooks.filter(b => normalizeCategory(b.category_name) === normalizeCategory(cat.key)).length;
            html += `
            <button class="category-tab ${cat.key === activeCategory ? 'active' : ''}" 
                    data-category="${cat.key}" 
                    style="--tab-color: ${cat.color}">
                <span class="tab-icon">${cat.icon}</span>
                <span class="tab-label">${cat.label}</span>
                <span class="tab-count">${count}</span>
            </button>`;
        });
        categoryTabsContainer.innerHTML = html;

        // Attach click events
        categoryTabsContainer.querySelectorAll('.category-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                activeCategory = tab.dataset.category;
                if (categorySelect) {
                    categorySelect.value = activeCategory;
                }
                // Trigger server-side fetch for category change
                filterAndRender(true);
            });
        });
    }

    // ─── Filter & Render Books ───
    async function filterAndRender(isFinalSearch = false) {
        const searchTerm = searchInput ? searchInput.value.trim() : '';
        const selectedCat = activeCategory;
        const selectedPrice = priceSelect ? priceSelect.value : 'الكل';

        let minPrice = null;
        let maxPrice = null;

        if (selectedPrice === '0-50') {
            maxPrice = 50;
        } else if (selectedPrice === '50-100') {
            minPrice = 50;
            maxPrice = 100;
        } else if (selectedPrice === '100+') {
            minPrice = 100;
        }

        // If it's a final search (button click or enter), we fetch from server
        if (isFinalSearch) {
            await fetchBooks(searchTerm, selectedCat, minPrice, maxPrice);
            return;
        }

        // Otherwise filter in memory for speed while typing
        let filtered = allBooks.filter(book => {
            const matchesSearch = !searchTerm ||
                book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                book.author.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesCat = selectedCat === 'all' || normalizeCategory(book.category_name) === normalizeCategory(selectedCat);

            const priceNum = parseFloat(book.price);
            let matchesPrice = true;
            if (selectedPrice === '0-50') matchesPrice = priceNum < 50;
            else if (selectedPrice === '50-100') matchesPrice = priceNum >= 50 && priceNum <= 100;
            else if (selectedPrice === '100+') matchesPrice = priceNum > 100;

            return matchesSearch && matchesCat && matchesPrice;
        });

        if (!booksGrid) return;

        if (filtered.length === 0) {
            booksGrid.innerHTML = '';
            if (noResults) noResults.style.display = 'block';
        } else {
            if (noResults) noResults.style.display = 'none';
            let html = '';
            filtered.forEach((book, i) => {
                if (!book) return;
                html += createBookCard(book, i * 100);
            });
            booksGrid.innerHTML = html;
            attachCardButtons();
        }

        if (resultsCount) {
            resultsCount.textContent = `عرض ${filtered.length} من ${allBooks.length} كتاب`;
        }

        if (typeof AOS !== 'undefined') {
            AOS.refreshHard();
        }
    }

    // ─── Event Listeners ───
    if (searchBtn) {
        searchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            filterAndRender(true); // Trigger server-side search
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', () => filterAndRender(false));
        // Enter key search
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                filterAndRender(true);
            }
        });
    }

    if (categorySelect) {
        categorySelect.addEventListener('change', () => {
            const val = categorySelect.value;
            activeCategory = val;
            filterAndRender(true); // Trigger server-side fetch
        });
    }

    if (priceSelect) {
        priceSelect.addEventListener('change', () => filterAndRender(true));
    }

    // ─── Hero Search Bar (home page) ───
    const heroSearchInput = document.querySelector('.hero .search-box input');
    const heroSearchBtn = document.querySelector('.hero .search-box .btn');
    if (heroSearchInput && heroSearchBtn) {
        heroSearchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const query = heroSearchInput.value.trim();
            if (query) {
                window.location.href = `books.html?search=${encodeURIComponent(query)}`;
            } else {
                window.location.href = 'books.html';
            }
        });
        heroSearchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                heroSearchBtn.click();
            }
        });
    }

    // ─── Handle URL search parameter ───
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search');
    if (searchQuery && searchInput) {
        searchInput.value = searchQuery;
    }
    const catQuery = urlParams.get('category');
    if (catQuery) {
        activeCategory = catQuery;
        if (categorySelect) {
            categorySelect.value = catQuery;
        }
    }

    // ─── Category Cards on Home Page ───
    document.querySelectorAll('.cat-card').forEach(card => {
        card.addEventListener('click', () => {
            const catKey = card.dataset.category || '';
            if (catKey) {
                window.location.href = `books.html?category=${encodeURIComponent(catKey)}`;
            }
        });
    });

    // ─── Initialize ───
    const initialSearch = urlParams.get('search') || '';
    const initialCat = urlParams.get('category') || 'all';
    fetchBooks(initialSearch, initialCat);
});
