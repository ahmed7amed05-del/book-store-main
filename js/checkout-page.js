/**
 * Checkout: ملخص السلة + إرسال الطلب.
 */

function normalizeBooksResponse(data) {
    return Array.isArray(data) ? data : [];
}

function findCartBook(books, cartItem) {
    if (!cartItem || cartItem.id == null || cartItem.id === '') return null;
    const want = String(cartItem.id);
    return books.find((b) => b && String(b.id) === want) || null;
}

function roundMoney(n) {
    const x = Number(n);
    if (!Number.isFinite(x)) return 0;
    return Math.round((x + Number.EPSILON) * 100) / 100;
}

function priceAfterDiscount(book) {
    if (!book || book.price == null) return 0;
    let basePrice = parseFloat(String(book.price).replace(/[^0-9.]/g, '')) || 0;
    let currentPrice = basePrice;
    if (book.discount) {
        let discountValue = String(book.discount).replace('%', '').trim();
        discountValue = parseFloat(discountValue);
        if (!isNaN(discountValue)) {
            if (String(book.discount).includes('%')) {
                currentPrice = basePrice - basePrice * (discountValue / 100);
            } else {
                currentPrice = basePrice - discountValue;
            }
        }
    }
    return roundMoney(currentPrice);
}

let selectedMethod = 'credit';

function selectPayment(el, method) {
    document.querySelectorAll('.payment-card').forEach((c) => c.classList.remove('active'));
    el.classList.add('active');
    selectedMethod = method;

    const cardDetails = document.getElementById('card-details');
    if (!cardDetails) return;
    if (method !== 'credit') {
        cardDetails.style.opacity = '0.5';
        cardDetails.style.pointerEvents = 'none';
    } else {
        cardDetails.style.opacity = '1';
        cardDetails.style.pointerEvents = 'auto';
    }
}

function resetSubmitButton(btn) {
    if (!btn) return;
    btn.innerHTML = 'تأكيد الطلب وشراء الآن';
    btn.disabled = false;
}

async function fetchBooksList() {
    const response = await fetch('../api/books.php', { credentials: 'same-origin' });
    const raw = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(raw && raw.error ? raw.error : 'تعذر تحميل الكتب');
    }
    return normalizeBooksResponse(raw);
}

async function parseJsonResponse(response) {
    const text = await response.text();
    try {
        return JSON.parse(text);
    } catch {
        const snippet = text.replace(/\s+/g, ' ').trim().slice(0, 200);
        throw new Error(snippet ? `استجابة غير JSON: ${snippet}` : 'استجابة فارغة من الخادم');
    }
}

function initCheckoutPage() {
    if (typeof AOS !== 'undefined') {
        AOS.init({ once: true });
    }

    const form = document.getElementById('checkout-form');
    if (!form) return;

    window.addEventListener('load', async () => {
        const itemsContainer = document.getElementById('checkout-items');
        const subtotalEl = document.getElementById('subtotal');
        const grandTotalEl = document.getElementById('grand-total');

        const cart = getCart();
        if (cart.length === 0) {
            window.location.href = 'home.html';
            return;
        }

        try {
            const allBooks = await fetchBooksList();
            const { cart: cleanCart, changed } = reconcileCartWithCatalog(allBooks);

            if (cleanCart.length === 0) {
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'info',
                        title: 'السلة لا تحتوي كتباً متوفرة',
                        text: 'تمت إزالة عناصر قديمة أو غير متوفرة. سيتم توجيهك للرئيسية.',
                        confirmButtonText: 'حسناً'
                    }).then(() => {
                        window.location.href = 'home.html';
                    });
                } else {
                    window.location.href = 'home.html';
                }
                return;
            }

            if (changed && typeof Swal !== 'undefined') {
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'info',
                    title: 'تم تحديث السلة',
                    text: 'أُزيلت عناصر غير متوفرة أو دُمجت التكرارات.',
                    showConfirmButton: false,
                    timer: 4000
                });
            }

            let total = 0;
            let html = '';

            cleanCart.forEach((item) => {
                const book = findCartBook(allBooks, item);
                if (!book) return;
                const currentPrice = priceAfterDiscount(book);
                const qty = Math.max(1, parseInt(item.qty, 10) || 1);
                total += currentPrice * qty;
                html += `
                <div class="order-item d-flex align-items-center mb-3">
                    <img src="../${book.image}" alt="${book.title}" class="me-3" style="width: 50px; height: 70px; object-fit: cover; border-radius: 4px;">
                    <div class="flex-grow-1 ms-3">
                        <h6 class="mb-0 fw-bold">${book.title}</h6>
                        <small class="text-muted">الكمية: ${qty}</small>
                    </div>
                    <div class="fw-bold">${roundMoney(currentPrice * qty).toFixed(2)} جنيه</div>
                </div>
            `;
            });

            if (itemsContainer) itemsContainer.innerHTML = html;
            const t = roundMoney(total).toFixed(2) + ' جنيه';
            if (subtotalEl) subtotalEl.textContent = t;
            if (grandTotalEl) grandTotalEl.textContent = t;
        } catch (err) {
            console.error('Checkout data fail', err);
        }

        if (typeof auth !== 'undefined' && auth.isLoggedIn()) {
            const user = auth.getUser();
            const nameEl = document.getElementById('fullName');
            if (nameEl && user && user.fullname) nameEl.value = user.fullname;
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const fullName = document.getElementById('fullName').value;
        const phone = document.getElementById('phone').value;
        const address = document.getElementById('address').value;
        const btn = e.target.querySelector('button[type="submit"]');

        let allBooks;
        try {
            allBooks = await fetchBooksList();
        } catch (err) {
            console.error(err);
            Swal.fire('خطأ', err.message || 'تعذر تحميل بيانات الكتب', 'error');
            return;
        }

        const { cart: cleanCart, changed } = reconcileCartWithCatalog(allBooks);
        if (cleanCart.length === 0) {
            resetSubmitButton(btn);
            Swal.fire({
                icon: 'info',
                title: 'السلة فارغة',
                text: 'لا توجد كتب متوفرة في السلة بعد التحديث.',
                confirmButtonText: 'حسناً'
            }).then(() => {
                window.location.href = 'home.html';
            });
            return;
        }

        if (changed && typeof Swal !== 'undefined') {
            await Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'info',
                title: 'تم تنظيف السلة تلقائياً',
                text: 'أُزيلت عناصر غير متوفرة قبل إرسال الطلب.',
                showConfirmButton: false,
                timer: 3500
            });
        }

        const orderItems = [];
        let total = 0;
        for (const item of cleanCart) {
            const book = findCartBook(allBooks, item);
            if (!book) continue;
            const currentPrice = priceAfterDiscount(book);
            const qty = Math.max(1, parseInt(item.qty, 10) || 1);
            total += currentPrice * qty;
            orderItems.push({
                id: book.id,
                qty: qty,
                price: currentPrice
            });
        }

        if (orderItems.length === 0) {
            resetSubmitButton(btn);
            Swal.fire('السلة فارغة', 'لا يمكن إتمام الطلب.', 'info');
            return;
        }

        total = roundMoney(total);
        if (total <= 0) {
            resetSubmitButton(btn);
            Swal.fire('خطأ', 'إجمالي الطلب غير صالح.', 'error');
            return;
        }

        const orderData = {
            total_amount: total,
            payment_method: selectedMethod,
            shipping_address: `${fullName}, ${address}`,
            phone: phone,
            items: orderItems
        };

        btn.innerHTML = '<i class="fas fa-spinner fa-spin ms-2"></i> جاري معالجة الطلب...';
        btn.disabled = true;

        try {
            const orderResponse = await fetch('../api/orders.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify(orderData)
            });

            const result = await parseJsonResponse(orderResponse);

            if (!orderResponse.ok && !result.success) {
                throw new Error(result.message || `خطأ HTTP ${orderResponse.status}`);
            }

            if (result.success) {
                Swal.fire({
                    title: 'تهانينا! 🎉',
                    text: 'تم إتمام طلبك بنجاح. رقم الطلب: #' + result.order_id,
                    icon: 'success',
                    confirmButtonText: 'العودة للرئيسية',
                    confirmButtonColor: 'var(--primary-color)',
                    allowOutsideClick: false
                }).then(() => {
                    localStorage.removeItem('cart');
                    window.location.href = 'home.html';
                });
            } else {
                throw new Error(result.message || 'فشل غير معروف');
            }
        } catch (err) {
            console.error(err);
            Swal.fire('خطأ!', 'فشل في إرسال الطلب: ' + (err.message || String(err)), 'error');
            resetSubmitButton(btn);
        }
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCheckoutPage);
} else {
    initCheckoutPage();
}
