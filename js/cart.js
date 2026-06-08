// cart.js
// السلة في localStorage — الشكل: [{ id: "12", qty: 1 }, ...]

function getCart() {
    const raw = localStorage.getItem('cart');
    if (!raw) return [];
    try {
        let parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];

        // ترحيل: مصفوفة معرفات نصية قديمة
        if (parsed.length > 0 && typeof parsed[0] === 'string') {
            parsed = parsed.map((id) => ({ id: String(id), qty: 1 }));
            localStorage.setItem('cart', JSON.stringify(parsed));
        }

        return parsed
            .filter((item) => item && item.id != null && String(item.id).trim() !== '')
            .map((item) => ({
                id: String(item.id).trim(),
                qty: Math.max(1, parseInt(item.qty, 10) || 1)
            }));
    } catch {
        return [];
    }
}

function saveCart(cart, options = {}) {
    const skipRender = options.skipRender === true;
    const clean = Array.isArray(cart)
        ? cart
              .filter((item) => item && item.id != null && String(item.id).trim() !== '')
              .map((item) => ({
                  id: String(item.id).trim(),
                  qty: Math.max(1, parseInt(item.qty, 10) || 1)
              }))
        : [];
    localStorage.setItem('cart', JSON.stringify(clean));
    updateCartBadge();
    if (!skipRender) {
        renderCart();
    }
}

function addToCart(id) {
    if (id == null || String(id).trim() === '') return;
    const sid = String(id).trim();
    const cart = getCart();
    const item = cart.find((i) => String(i.id) === sid);
    if (item) {
        item.qty += 1;
    } else {
        cart.push({ id: sid, qty: 1 });
    }
    saveCart(cart);
}

function removeFromCart(id) {
    if (id == null) return;
    const sid = String(id);
    const cart = getCart().filter((i) => String(i.id) !== sid);
    saveCart(cart);
}

function updateQuantity(id, qty) {
    if (id == null) return;
    const sid = String(id);
    const n = parseInt(qty, 10);
    const cart = getCart();
    const item = cart.find((i) => String(i.id) === sid);
    if (!item) return;

    if (!Number.isFinite(n) || n <= 0) {
        saveCart(cart.filter((i) => String(i.id) !== sid));
    } else {
        item.qty = n;
        saveCart(cart);
    }
}

function getQuantity(id) {
    if (id == null) return 0;
    const sid = String(id);
    const item = getCart().find((i) => String(i.id) === sid);
    return item ? item.qty : 0;
}

function getTotalItems() {
    const cart = getCart();
    if (cart.length === 0) return 0;
    return cart.reduce((total, item) => total + Math.max(1, parseInt(item.qty, 10) || 1), 0);
}

/**
 * يزامن السلة مع الكتب من السيرفر ويُحدّث الشارة — يُستدعى حتى على صفحات بدون قائمة السلة (مثل checkout).
 */
async function syncCartBadgeWithCatalog() {
    try {
        const cart = getCart();
        if (cart.length === 0) {
            updateCartBadge();
            return;
        }
        const response = await fetch('../api/books.php', { credentials: 'same-origin' });
        const raw = await response.json().catch(() => null);
        const allBooks = Array.isArray(raw) ? raw : [];
        reconcileCartWithCatalog(allBooks);
    } catch (e) {
        console.warn('syncCartBadgeWithCatalog', e);
    } finally {
        updateCartBadge();
    }
}

/**
 * يطابق السلة مع قائمة الكتب: يحذف غير الموجود، ويدمج تكرار نفس المعرف.
 * @returns {{ cart: Array<{id:string,qty:number}>, changed: boolean }}
 */
function reconcileCartWithCatalog(allBooks) {
    const books = Array.isArray(allBooks) ? allBooks : [];
    const cart = getCart();
    const merged = new Map();

    for (const item of cart) {
        const id = String(item.id);
        const book = books.find((b) => b && String(b.id) === id);
        if (!book) continue;
        const qty = Math.max(1, parseInt(item.qty, 10) || 1);
        merged.set(id, (merged.get(id) || 0) + qty);
    }

    const newCart = Array.from(merged.entries()).map(([bid, qty]) => ({ id: bid, qty }));
    const before = JSON.stringify(cart);
    const after = JSON.stringify(newCart);
    const changed = before !== after;
    if (changed) {
        saveCart(newCart, { skipRender: true });
    }
    return { cart: newCart, changed };
}

function linePriceFromBook(book) {
    if (!book || book.price == null) return 0;
    let base = parseFloat(String(book.price).replace(/[^0-9.]/g, '')) || 0;
    let current = base;
    if (book.discount) {
        const dv = parseFloat(String(book.discount).replace('%', '').trim());
        if (!isNaN(dv)) {
            if (String(book.discount).includes('%')) {
                current = base - base * (dv / 100);
            } else {
                current = base - dv;
            }
        }
    }
    return Math.max(0, Math.round((current + Number.EPSILON) * 100) / 100);
}

function updateCartBadge() {
    const badges = document.querySelectorAll('.cart-badge');
    const totalItems = getTotalItems();
    badges.forEach((badge) => {
        badge.textContent = totalItems;
        badge.style.display = totalItems > 0 ? 'block' : 'none';
    });
}

async function renderCart() {
    const listBody = document.getElementById('cart-items-list');
    const totalElement = document.getElementById('cart-total-price');

    // صفحات بدون offcanvas للسلة: ما زلنا ننظّف localStorage ونحدّث الشارة
    if (!listBody) {
        await syncCartBadgeWithCatalog();
        return;
    }

    let cart = getCart();
    if (cart.length === 0) {
        listBody.innerHTML =
            '<div class="text-center text-muted py-5"><i class="fas fa-shopping-basket fa-3x mb-3"></i><p>السلة فارغة حاليا</p></div>';
        if (totalElement) totalElement.textContent = '0 جنيه';
        updateCartBadge();
        return;
    }

    try {
        const response = await fetch('../api/books.php', { credentials: 'same-origin' });
        const raw = await response.json().catch(() => null);
        const allBooks = Array.isArray(raw) ? raw : [];

        const { cart: cleanCart } = reconcileCartWithCatalog(allBooks);
        cart = cleanCart;

        if (cart.length === 0) {
            listBody.innerHTML =
                '<div class="text-center text-muted py-5"><i class="fas fa-shopping-basket fa-3x mb-3"></i><p>السلة فارغة حاليا</p></div>';
            if (totalElement) totalElement.textContent = '0 جنيه';
            updateCartBadge();
            return;
        }

        let html = '';
        let totalPrice = 0;

        cart.forEach((item) => {
            const book = allBooks.find((b) => b && String(b.id) === String(item.id));
            if (!book) return;

            const currentPrice = linePriceFromBook(book);
            const qty = Math.max(1, parseInt(item.qty, 10) || 1);
            const itemTotal = Math.round((currentPrice * qty + Number.EPSILON) * 100) / 100;
            totalPrice += itemTotal;

            const idJs = JSON.stringify(String(item.id));

            html += `
                    <div class="cart-item d-flex align-items-center mb-3 pb-3 border-bottom">
                        <img src="../${book.image}" alt="${book.title.replace(/"/g, '&quot;')}" style="width: 60px; height: 80px; object-fit: cover; border-radius: 5px;" class="me-3">
                        <div class="flex-grow-1 ms-3">
                            <h6 class="mb-1">${book.title}</h6>
                            <div class="text-muted small mb-2">${currentPrice.toFixed(2)} ج.م</div>
                            <div class="d-flex align-items-center">
                                <button type="button" class="btn btn-sm btn-outline-secondary px-2 py-0 ms-2" onclick='updateQuantity(${idJs}, ${qty - 1})'>-</button>
                                <span class="qty px-2">${qty}</span>
                                <button type="button" class="btn btn-sm btn-outline-secondary px-2 py-0 me-2" onclick='updateQuantity(${idJs}, ${qty + 1})'>+</button>
                            </div>
                        </div>
                        <div class="ms-auto text-end">
                            <div class="fw-bold mb-2">${itemTotal.toFixed(2)} جنيه</div>
                            <button type="button" class="btn btn-sm btn-outline-danger" onclick='removeFromCart(${idJs})'><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                `;
        });

        listBody.innerHTML = html;
        if (totalElement) totalElement.textContent = totalPrice.toFixed(2) + ' جنيه';
        updateCartBadge();
    } catch (error) {
        console.error('Cart render failed:', error);
        listBody.innerHTML = '<p class="text-danger text-center">حدث خطأ أثناء تحميل تفاصيل السلة.</p>';
        updateCartBadge();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    void renderCart();

    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const cart = getCart();
            if (cart.length === 0) {
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        title: 'السلة فارغة!',
                        text: 'يجب إضافة بعض الكتب إلى السلة أولاً.',
                        icon: 'warning',
                        confirmButtonText: 'اذهب للتسوق',
                        confirmButtonColor: 'var(--primary-color)'
                    });
                } else {
                    alert('سلة المشتريات فارغة!');
                }
                return;
            }

            if (typeof auth !== 'undefined' && !auth.isLoggedIn()) {
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        title: 'تحتاج لتسجيل الدخول',
                        text: 'يجب تسجيل الدخول أولاً لإتمام عملية الشراء',
                        icon: 'info',
                        showCancelButton: true,
                        confirmButtonText: 'تسجيل الدخول',
                        cancelButtonText: 'إلغاء',
                        confirmButtonColor: 'var(--primary-color)',
                        cancelButtonColor: '#aaa'
                    }).then((result) => {
                        if (result.isConfirmed) {
                            localStorage.setItem('redirectAfterLogin', 'cart');
                            window.location.href = 'login.html';
                        }
                    });
                } else {
                    alert('يجب تسجيل الدخول أولاً لإتمام عملية الشراء');
                    localStorage.setItem('redirectAfterLogin', 'cart');
                    window.location.href = 'login.html';
                }
                return;
            }

            window.location.href = 'checkout.html';
        });
    }
});
