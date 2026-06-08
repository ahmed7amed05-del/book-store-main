document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('book-container');
    const breadcrumbTitle = document.getElementById('breadcrumb-title');

    // Get the book ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const bookId = urlParams.get('id');

    if (!bookId) {
        window.location.href = 'books.html';
        return;
    }

    async function fetchBookDetail() {
        try {
            const response = await fetch(`../api/books.php?id=${bookId}`);
            if (!response.ok) throw new Error('فشل في تحميل بيانات الكتاب');
            const book = await response.json();
            if (!book || book.error) { renderError(); return; }
            renderBookReview(book);
        } catch (error) {
            console.error('Error:', error);
            renderError();
        }
    }

    function renderError() {
        container.innerHTML = `<div class="text-center py-5"><i class="fas fa-exclamation-triangle fa-4x text-warning mb-4"></i><h2>عذراً، الكتاب غير موجود</h2><a href="books.html" class="btn btn-primary mt-3">العودة لصفحة الكتب</a></div>`;
    }

    function renderBookReview(book) {
        if (!breadcrumbTitle) return;
        breadcrumbTitle.textContent = book.title;
        const categories = book.category_name ? [book.category_name] : ['عام'];
        const badgesHtml = categories.map(cat => `<span class="badge rounded-pill px-3 py-2" style="background:var(--secondary-color);font-size:.9rem; margin-left: 5px;">${cat}</span>`).join('');
        
        // Handle discount calculation
        const basePrice = parseFloat(book.price.toString().replace(/[^0-9.]/g, '')) || 0;
        let currentPrice = basePrice;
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

        const priceStr = `${currentPrice.toFixed(2)} ج.م`;
        const oldPriceStr = discountLabel ? `${basePrice.toFixed(2)} ج.م` : null;
        
        let starsHtml = '';
        const rating = parseFloat(book.rating) || 0;
        for (let i = 1; i <= 5; i++) {
            if (i <= Math.floor(rating)) {
                starsHtml += '<i class="fas fa-star"></i>';
            } else if (i - 0.5 <= rating) {
                starsHtml += '<i class="fas fa-star-half-alt"></i>';
            } else {
                starsHtml += '<i class="far fa-star"></i>';
            }
        }

        container.innerHTML = `
            <div class="book-details-card" data-aos="fade-up">
                <div class="row align-items-center g-5">
                    <div class="col-md-4 text-center" data-aos="fade-left" data-aos-delay="100">
                        <img src="../${book.image}" alt="${book.title}" class="book-cover img-fluid" style="border-radius:15px; box-shadow: 0 10px 30px rgba(0,0,0,0.1);">
                        <div class="mt-4 d-flex justify-content-center gap-2 flex-wrap">
                            <button class="btn btn-cart flex-fill" id="detail-btn-cart" data-id="${book.id}"><i class="fas fa-shopping-cart me-2"></i>أضف للسلة</button>
                            <button class="btn btn-fav" id="detail-btn-fav" data-id="${book.id}" style="padding: 13px 25px;"><i class="far fa-heart"></i></button>
                        </div>
                        <div class="mt-3">
                            <button class="btn btn-success w-100 py-3 rounded-pill fw-bold" id="btn-read-book"><i class="fas fa-book-reader me-2"></i>قراءة الكتاب</button>
                        </div>
                    </div>
                    <div class="col-md-8" data-aos="fade-right" data-aos-delay="200">
                        <div class="d-flex flex-wrap gap-2 mb-3">${badgesHtml}</div>
                        <h1 class="book-title mb-2">${book.title}</h1>
                        <div class="d-flex align-items-center gap-2 my-3">
                            <span style="color:#ffc107;font-size:1.2rem;">${starsHtml}</span>
                            <span class="text-muted">(${book.reviews_count || 0} تقييم حقيقي)</span>
                        </div>
                        <p class="text-muted" style="line-height:1.8; font-size:1.1rem;">${book.description || 'لا يوجد وصف متاح لهذا الكتاب حالياً.'}</p>
                        <div class="price-box my-4 p-3 bg-light rounded-3 d-inline-block">
                            <span class="price-current fs-3 fw-bold text-primary">${priceStr}</span>
                            ${oldPriceStr ? `<span class="price-old ms-3 text-muted text-decoration-line-through">${oldPriceStr}</span>` : ''}
                            ${book.discount ? `<span class="badge bg-danger ms-2">خصم ${book.discount}</span>` : ''}
                        </div>
                        <div class="mt-4 border-top pt-4">
                            <div class="row g-3">
                                <div class="col-sm-6"><div class="info-row d-flex justify-content-between border-bottom pb-2"><strong>الناشر:</strong> <span>${book.publisher || 'غير معروف'}</span></div></div>
                                <div class="col-sm-6"><div class="info-row d-flex justify-content-between border-bottom pb-2"><strong>الصفحات:</strong> <span>${book.pages || 0} صفحة</span></div></div>
                                <div class="col-sm-6"><div class="info-row d-flex justify-content-between border-bottom pb-2"><strong>سنة النشر:</strong> <span>${book.publish_year || 'غير معروف'}</span></div></div>
                                <div class="col-sm-6"><div class="info-row d-flex justify-content-between border-bottom pb-2"><strong>اللغة:</strong> <span>${book.language || 'العربية'}</span></div></div>
                                <div class="col-sm-12"><div class="info-row d-flex justify-content-between border-bottom pb-2"><strong>رقم ISBN:</strong> <span>${book.isbn || 'N/A'}</span></div></div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="row mt-5">
                    <div class="col-md-6 border-end">
                        <h3 class="section-divider mb-4">قيم هذا الكتاب</h3>
                        <div id="rating-form-container">
                            <div class="rating-box p-4 rounded-4 bg-light shadow-sm">
                                <p class="mb-2 fw-bold">ما هو تقييمك للكتاب؟</p>
                                <div class="rating-stars mb-3">
                                    <input type="radio" name="star-rating" id="star-5" value="5"><label for="star-5"><i class="fas fa-star"></i></label>
                                    <input type="radio" name="star-rating" id="star-4" value="4"><label for="star-4"><i class="fas fa-star"></i></label>
                                    <input type="radio" name="star-rating" id="star-3" value="3"><label for="star-3"><i class="fas fa-star"></i></label>
                                    <input type="radio" name="star-rating" id="star-2" value="2"><label for="star-2"><i class="fas fa-star"></i></label>
                                    <input type="radio" name="star-rating" id="star-1" value="1"><label for="star-1"><i class="fas fa-star"></i></label>
                                </div>
                                <textarea id="rating-comment" class="form-control rounded-4 mb-3" placeholder="اكتب رأيك في الكتاب هنا (اختياري)..." rows="3"></textarea>
                                <button id="submit-rating-btn" class="btn btn-primary w-100 py-2 rounded-pill fw-bold">إرسال التقييم</button>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <h3 class="section-divider mb-4">آراء القراء</h3>
                        <div id="reviews-list">
                            <div class="text-center py-4 text-muted">جاري تحميل المراجعات...</div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        setupListeners(book);
    }

    function setupListeners(book) {
        const cartBtn = document.getElementById('detail-btn-cart');
        const favBtn = document.getElementById('detail-btn-fav');
        const readBtn = document.getElementById('btn-read-book');

        if (typeof getQuantity !== 'undefined' && getQuantity(book.id) > 0) {
            cartBtn.innerHTML = '<i class="fas fa-check me-2"></i>مضاف للسلة';
            cartBtn.classList.add('btn-secondary');
        }

        if (!book.is_purchased) {
            readBtn.innerHTML = '<i class="fas fa-lock me-2"></i>اشترِ للقراءة';
            readBtn.classList.replace('btn-outline-primary', 'btn-outline-secondary');
        } else {
            readBtn.innerHTML = '<i class="fas fa-file-pdf me-2"></i>قراءة الآن';
        }

        cartBtn.addEventListener('click', () => {
            if (getQuantity(book.id) === 0) {
                addToCart(book.id);
                cartBtn.innerHTML = '<i class="fas fa-check me-2"></i>مضاف للسلة';
                cartBtn.classList.add('btn-secondary');
            } else {
                removeFromCart(book.id);
                cartBtn.innerHTML = '<i class="fas fa-shopping-cart me-2"></i>أضف للسلة';
                cartBtn.classList.remove('btn-secondary');
            }
        });

        let favs = JSON.parse(localStorage.getItem('favorites') || '[]');
        if (favs.includes(book.id.toString())) {
            favBtn.innerHTML = '<i class="fas fa-heart text-danger"></i>';
        }

        favBtn.addEventListener('click', () => {
            let currentFavs = JSON.parse(localStorage.getItem('favorites') || '[]');
            const idStr = book.id.toString();
            if (currentFavs.includes(idStr)) {
                currentFavs = currentFavs.filter(i => i !== idStr);
                favBtn.innerHTML = '<i class="far fa-heart"></i>';
            } else {
                currentFavs.push(idStr);
                favBtn.innerHTML = '<i class="fas fa-heart text-danger"></i>';
            }
            localStorage.setItem('favorites', JSON.stringify(currentFavs));
        });

        readBtn.addEventListener('click', () => {
            if (book.is_purchased) {
                if (book.pdf_file) {
                    window.open(book.pdf_file, '_blank');
                } else {
                    openReader(book);
                }
            } else {
                Swal.fire({
                    title: 'هذا الكتاب محمي 🔒',
                    text: 'يجب عليك شراء الكتاب وإتمام عملية الدفع لتتمكن من قراءته بنسخة PDF.',
                    icon: 'info',
                    showCancelButton: true,
                    confirmButtonText: 'شراء الآن',
                    cancelButtonText: 'إلغاء',
                    confirmButtonColor: 'var(--primary-color)'
                }).then((result) => {
                    if (result.isConfirmed) {
                        addToCart(book.id);
                        window.location.href = 'checkout.html';
                    }
                });
            }
        });

        if (urlParams.get('read') === 'true') {
            setTimeout(() => {
                if (book.pdf_file) window.open(book.pdf_file, '_blank');
                else openReader(book);
            }, 500);
        }

        // Ratings Logic
        fetchRatings(book.id);

        const submitRatingBtn = document.getElementById('submit-rating-btn');
        if (submitRatingBtn) {
            submitRatingBtn.addEventListener('click', () => {
                const selectedRating = document.querySelector('input[name="star-rating"]:checked');
                const comment = document.getElementById('rating-comment').value;

                if (!selectedRating) {
                    Swal.fire('خطأ', 'يرجى اختيار عدد النجوم أولاً', 'warning');
                    return;
                }

                submitRating(book.id, selectedRating.value, comment);
            });
        }
    }

    async function fetchRatings(bookId) {
        const reviewsList = document.getElementById('reviews-list');
        try {
            const response = await fetch(`../api/ratings.php?book_id=${bookId}`);
            const ratings = await response.json();

            if (ratings.length === 0) {
                reviewsList.innerHTML = '<div class="text-center py-4 text-muted">لا توجد مراجعات لهذا الكتاب بعد. كن أول من يقيمه!</div>';
                return;
            }

            reviewsList.innerHTML = ratings.map(r => `
                <div class="user-review-card fade-in">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0 fw-bold">${r.fullname}</h6>
                        <div style="color:#ffc107; font-size:.9rem;">
                            ${Array(5).fill(0).map((_, i) => `<i class="${i < r.rating ? 'fas' : 'far'} fa-star"></i>`).join('')}
                        </div>
                    </div>
                    <p class="mb-1 text-muted small">${new Date(r.created_at).toLocaleDateString('ar-EG')}</p>
                    <p class="mb-0 mt-2">${r.comment || '<span class="opacity-50 italic">بدون تعليق</span>'}</p>
                </div>
            `).join('');
        } catch (error) {
            console.error('Error fetching ratings:', error);
            reviewsList.innerHTML = '<div class="text-danger">فشل في تحميل المراجعات</div>';
        }
    }

    async function submitRating(bookId, rating, comment) {
        const submitBtn = document.getElementById('submit-rating-btn');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> جاري الإرسال...';

        try {
            const response = await fetch('../api/ratings.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ book_id: bookId, rating, comment })
            });

            const result = await response.json();

            if (result.success) {
                Swal.fire('تم بنجاح!', result.message, 'success');
                // Refresh ratings and book info (to update display stars)
                fetchRatings(bookId);
                fetchBookDetail(); // Re-fetch to update the main rating display
            } else {
                Swal.fire('تنبيه', result.message, 'info');
            }
        } catch (error) {
            console.error('Error submitting rating:', error);
            Swal.fire('خطأ', 'فشل في الاتصال بالخادم', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'إرسال التقييم';
        }
    }

    fetchBookDetail();
});

let currentFontSize = 1.3;
let currentTheme = 'light';

function openReader(book) {
    const overlay = document.getElementById('reader-overlay');
    const content = document.getElementById('reader-text-content');
    if (!overlay || !content) return;

    document.getElementById('reader-title').textContent = 'قراءة: ' + book.title;
    document.getElementById('reader-page-title').textContent = book.title;
    document.getElementById('reader-page-author').textContent = 'بقلم: ' + book.author;

    let readerContent = `<p>${book.description || 'لا يوجد محتوى متاح حالياً.'}</p>`;
    for (let i = 0; i < 5; i++) {
        readerContent += `<p>هذا النص يظهر لأن الكتاب لا يحتوي على نسخة PDF حالياً. عند رفع ملف PDF من لوحة التحكم، سيفتح الكتاب الحقيقي هنا بدلاً من هذا النص الافتراضي.</p>`;
    }

    content.innerHTML = readerContent;
    setTheme(currentTheme);
    overlay.style.display = 'flex';
    setTimeout(() => overlay.classList.add('active'), 10);
    document.body.style.overflow = 'hidden';

    const readerBody = document.getElementById('reader-body');
    if (readerBody) {
        readerBody.onscroll = () => {
            const winScroll = readerBody.scrollTop;
            const height = readerBody.scrollHeight - readerBody.clientHeight;
            const scrolled = (winScroll / height) * 100;
            const progress = document.getElementById('reader-progress');
            if (progress) progress.style.width = scrolled + "%";
        };
    }
}

function toggleReader() {
    const overlay = document.getElementById('reader-overlay');
    if (!overlay) return;
    overlay.classList.remove('active');
    setTimeout(() => {
        overlay.style.display = 'none';
        document.body.style.overflow = 'auto';
    }, 500);
    if (document.fullscreenElement) document.exitFullscreen();
}

function toggleSettings() {
    const panel = document.getElementById('settings-panel');
    if (panel) panel.classList.toggle('active');
}

function setTheme(theme) {
    const overlay = document.getElementById('reader-overlay');
    if (!overlay) return;
    overlay.classList.remove('reader-theme-light', 'reader-theme-sepia', 'reader-theme-dark');
    overlay.classList.add('reader-theme-' + theme);
    document.querySelectorAll('.theme-btn').forEach(btn => btn.classList.remove('active'));
    const btn = document.querySelector('.theme-' + theme);
    if (btn) btn.classList.add('active');
    currentTheme = theme;
}

function changeFontSize(delta) {
    currentFontSize += delta;
    if (currentFontSize < 0.8) currentFontSize = 0.8;
    if (currentFontSize > 2.5) currentFontSize = 2.5;
    const textTarget = document.getElementById('reader-text-content');
    if (textTarget) textTarget.style.fontSize = currentFontSize + 'rem';
    const valLabel = document.getElementById('font-size-val');
    if (valLabel) valLabel.textContent = Math.round(currentFontSize / 1.3 * 100) + '%';
}

function setFontFamily(family) {
    const wrapper = document.getElementById('reader-content-wrapper');
    if (wrapper) wrapper.style.fontFamily = family;
}

function resetSettings() {
    setTheme('light');
    currentFontSize = 1.3;
    changeFontSize(0);
    setFontFamily("'Cairo', sans-serif");
    const select = document.querySelector('select');
    if (select) select.value = "'Cairo', sans-serif";
}

function toggleFullscreen() {
    const reader = document.getElementById('reader-overlay');
    if (!reader) return;
    if (!document.fullscreenElement) reader.requestFullscreen().catch(() => {});
    else document.exitFullscreen();
}

function nextPage() {
    const readerBody = document.getElementById('reader-body');
    if (readerBody) readerBody.scrollBy(0, readerBody.clientHeight * 0.8);
}

function prevPage() {
    const readerBody = document.getElementById('reader-body');
    if (readerBody) readerBody.scrollBy(0, -readerBody.clientHeight * 0.8);
}

let idleTimer;
document.addEventListener('mousemove', () => {
    const overlay = document.getElementById('reader-overlay');
    if (!overlay || !overlay.classList.contains('active')) return;
    overlay.classList.remove('reading-mode');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => overlay.classList.add('reading-mode'), 4000);
});
