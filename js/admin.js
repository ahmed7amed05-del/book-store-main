// admin.js - Admin Dashboard Logic (Connected to PHP Backend)

let allBooks = [];
let allCategories = [];

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Check if user is admin
    const currentUser = auth.getUser();
    if (!currentUser || currentUser.role !== 'admin') {
        Swal.fire({
            title: 'دخول غير مصرح!',
            text: 'عذراً، هذه الصفحة مخصصة للمسؤولين فقط.',
            icon: 'error',
            confirmButtonText: 'العودة للرئيسية'
        }).then(() => {
            window.location.href = 'home.html';
        });
        return;
    }

    // Initialize Admin Page
    document.getElementById('admin-name').textContent = currentUser.fullname;

    // Load Categories
    await loadCategories();

    // 2. Sidebar Navigation
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.getAttribute('data-section');
            switchSection(section);
        });
    });

    // 3. Load Initial Data
    loadDashboardStats();
    renderRecentOrders();
    renderTopSelling();

    // 4. Book Management Logic
    const bookForm = document.getElementById('bookForm');
    if (bookForm) {
        bookForm.addEventListener('submit', (e) => {
            e.preventDefault();
            saveBook();
        });
    }

    // Search and Filter Listeners
    document.getElementById('bookSearch')?.addEventListener('input', renderBooksTable);
    document.getElementById('categoryFilter')?.addEventListener('change', renderBooksTable);
});

async function loadCategories() {
    try {
        const response = await fetch('../api/categories.php');
        allCategories = await response.json();

        // Fill Category Select in Modal
        const select = document.getElementById('bookCategory');
        if (select) {
            select.innerHTML = allCategories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
        }

        // Fill Category Filter
        const filter = document.getElementById('categoryFilter');
        if (filter) {
            filter.innerHTML = '<option value="all">كل التصنيفات</option>' +
                allCategories.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
        }
    } catch (error) {
        console.error('Failed to load categories', error);
    }
}

// Switch Between Sections
function switchSection(sectionId) {
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.toggle('active', item.getAttribute('data-section') === sectionId);
    });

    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.add('d-none');
    });

    const targetSection = document.getElementById(`section-${sectionId}`);
    if (targetSection) {
        targetSection.classList.remove('d-none');
    }

    const titles = {
        dashboard: { main: 'لوحة التحكم', sub: 'نظرة عامة على أداء المتجر اليوم' },
        books: { main: 'إدارة الكتب', sub: 'إضافة، تعديل وحذف الكتب من المتجر' },
        orders: { main: 'إدارة الطلبات', sub: 'متابعة طلبات العملاء وحالات التوصيل' },
        users: { main: 'إدارة المستخدمين', sub: 'التحكم في عضويات المستخدمين والأدوار' }
    };

    document.getElementById('section-title').textContent = titles[sectionId]?.main || '';
    document.getElementById('section-subtitle').textContent = titles[sectionId]?.sub || '';

    if (sectionId === 'books') renderBooksTable();
    if (sectionId === 'dashboard') loadDashboardStats();
    if (sectionId === 'users') renderUsersTable();
    if (sectionId === 'orders') renderOrdersTable();
}

function viewOrderDetails(id) {
    // This could open a modal or just show an alert with details
    Swal.fire({
        title: `تفاصيل الطلب #ORD-${id}`,
        text: 'سيتم إضافة نافذة عرض التفاصيل الكاملة قريباً. حالياً يمكنك رؤية الملخص في الجدول.',
        icon: 'info',
        confirmButtonText: 'حسناً'
    });
}

// Stats and Dashboard Functions
async function loadDashboardStats() {
    try {
        const response = await fetch('../api/stats.php');
        const stats = await response.json();

        document.getElementById('stat-books-count').textContent = stats.books;
        document.getElementById('stat-orders-count').textContent = stats.orders;
        document.getElementById('stat-revenue').textContent = stats.revenue + " ج.م";
        document.getElementById('stat-users-count').textContent = stats.users;
    } catch (e) {
        console.error("Stats fail", e);
    }
}

async function renderRecentOrders() {
    try {
        const response = await fetch('../api/orders.php');
        const orders = await response.json();
        const tbody = document.getElementById('recent-orders-table');
        if (!tbody) return;

        tbody.innerHTML = orders.slice(0, 5).map(order => `
            <tr>
                <td class="fw-bold text-primary">#ORD-${order.id}</td>
                <td>${order.customer_name || 'زائر'}</td>
                <td>${new Date(order.created_at).toLocaleDateString('ar-EG')}</td>
                <td>${order.total_amount} ج.م</td>
                <td><span class="badge ${getStatusClass(order.status)}">${getStatusLabel(order.status)}</span></td>
            </tr>
        `).join('');
    } catch (e) { }
}

async function renderOrdersTable() {
    const tbody = document.getElementById('orders-table-body');
    if (!tbody) return;

    try {
        const response = await fetch('../api/orders.php');
        const orders = await response.json();

        tbody.innerHTML = orders.map(order => {
            const itemsHtml = order.items.map(item =>
                `• ${item.book_title} (${item.quantity})`
            ).join('<br>');

            return `
            <tr>
                <td class="fw-bold text-primary">#ORD-${order.id}</td>
                <td>
                    <div class="fw-bold">${order.customer_name || 'زائر'}</div>
                    <small class="text-muted">${order.phone}</small><br>
                    <small class="text-muted">${order.shipping_address}</small>
                </td>
                <td style="font-size: 0.85rem;">${itemsHtml}</td>
                <td class="fw-bold">${order.total_amount} ج.م</td>
                <td>
                    <select class="form-select form-select-sm border-0 ${getStatusClass(order.status)}" 
                            onchange="updateOrderStatus(${order.id}, this.value)"
                            style="width: 130px; font-weight: bold;">
                        <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>معلق</option>
                        <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>جاري التنفيذ</option>
                        <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>مكتمل</option>
                        <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>ملغي</option>
                    </select>
                </td>
                <td>
                    <button class="btn btn-sm btn-outline-danger border-0" onclick="deleteOrder(${order.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary border-0" onclick="viewOrderDetails(${order.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
            `;
        }).join('');
    } catch (e) {
        console.error("Orders load fail", e);
    }
}

async function updateOrderStatus(id, status) {
    try {
        const response = await fetch('../api/orders.php', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, status })
        });
        const result = await response.json();
        if (result.success) {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'تم تحديث حالة الطلب',
                showConfirmButton: false,
                timer: 2000
            });
            renderOrdersTable();
            renderRecentOrders();
            loadDashboardStats();
        }
    } catch (e) {
        Swal.fire('خطأ', 'فشل في تحديث الحالة', 'error');
    }
}

async function deleteOrder(id) {
    const result = await Swal.fire({
        title: 'هل أنت متأكد؟',
        text: "سيتم حذف الطلب نهائياً من قاعدة البيانات!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'نعم، احذف!',
        cancelButtonText: 'إلغاء'
    });

    if (result.isConfirmed) {
        try {
            const response = await fetch(`../api/orders.php?id=${id}`, { method: 'DELETE' });
            const resData = await response.json();
            if (resData.success) {
                Swal.fire('تم الحذف', 'تم حذف الطلب بنجاح.', 'success');
                renderOrdersTable();
                renderRecentOrders();
            }
        } catch (e) {
            Swal.fire('خطأ', 'فشل في حذف الطلب', 'error');
        }
    }
}

function getStatusLabel(status) {
    const labels = {
        'pending': 'معلق',
        'processing': 'جاري التنفيذ',
        'completed': 'مكتمل',
        'cancelled': 'ملغي'
    };
    return labels[status] || status;
}

function getStatusClass(status) {
    switch (status) {
        case 'completed': return 'bg-success-subtle text-success';
        case 'pending': return 'bg-warning-subtle text-warning';
        case 'processing': return 'bg-primary-subtle text-primary';
        case 'cancelled': return 'bg-danger-subtle text-danger';
        default: return 'bg-secondary-subtle text-secondary';
    }
}

async function renderTopSelling() {
    const response = await fetch('../api/books.php');
    const books = await response.json();
    const container = document.getElementById('top-selling-list');
    if (!container) return;

    // Sorting by sales_count (added in DB schema)
    const sorted = books.sort((a, b) => (b.sales_count || 0) - (a.sales_count || 0));

    container.innerHTML = sorted.slice(0, 4).map(book => `
        <div class="d-flex align-items-center gap-3 mb-4">
            <img src="../${book.image}" alt="${book.title}" class="book-img-td" style="width: 45px; height: 60px;">
            <div class="flex-grow-1">
                <h6 class="mb-0 fw-700">${book.title}</h6>
                <small class="text-muted">${book.author}</small>
            </div>
            <div class="text-end">
                <span class="fw-bold text-primary">${book.price} ج.م</span>
                <br><small class="text-success">${book.sales_count || 0} مبيعات</small>
            </div>
        </div>
    `).join('');
}

// Users Management
async function renderUsersTable() {
    const tbody = document.getElementById('users-table-body');
    if (!tbody) return;

    try {
        const response = await fetch('../api/users.php');
        const users = await response.json();

        tbody.innerHTML = users.map(user => `
            <tr>
                <td>${user.id}</td>
                <td class="fw-bold">${user.fullname}</td>
                <td>${user.email}</td>
                <td>
                    <select class="form-select form-select-sm w-auto" onchange="updateUserRole(${user.id}, this.value)">
                        <option value="user" ${user.role === 'user' ? 'selected' : ''}>مستخدم</option>
                        <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>مسؤول</option>
                    </select>
                </td>
                <td>${new Date(user.created_at).toLocaleDateString('ar-EG')}</td>
                <td>
                    <button class="btn-action btn-delete" onclick="deleteUser(${user.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (e) { }
}

async function updateUserRole(id, role) {
    await fetch(`../api/users.php?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role })
    });
    Swal.fire('تم التحديث', 'تم تغيير صلاحيات المستخدم بنجاح', 'success');
}

async function deleteUser(id) {
    const res = await Swal.fire({ title: 'حذف المستخدم؟', showCancelButton: true, confirmButtonText: 'نعم' });
    if (res.isConfirmed) {
        await fetch(`../api/users.php?id=${id}`, { method: 'DELETE' });
        renderUsersTable();
    }
}

// Books Management Functions
async function renderBooksTable() {
    const searchTerm = document.getElementById('bookSearch')?.value || '';
    const category = document.getElementById('categoryFilter')?.value || 'all';

    try {
        const response = await fetch(`../api/books.php?search=${searchTerm}&category=${category}`);
        allBooks = await response.json();

        const tbody = document.getElementById('books-table-body');
        if (!tbody) return;

        tbody.innerHTML = allBooks.map((book, index) => `
            <tr>
                <td><img src="../${book.image}" class="book-img-td"></td>
                <td class="fw-700">${book.title}</td>
                <td>${book.author}</td>
                <td><span class="badge bg-light text-dark border">${book.category_name || 'عام'}</span></td>
                <td class="text-primary fw-bold">
                    ${book.price} ج.م
                    ${book.pdf_file ? '<br><span class="badge bg-success-subtle text-success mt-1" style="font-size:0.7rem;"><i class="fas fa-file-pdf"></i> PDF</span>' : ''}
                </td>
                <td>${book.stock}</td>
                <td>
                    <button class="btn-action btn-edit" onclick="editBook(${book.id})" title="تعديل">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="deleteBook(${book.id})" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (e) {
        console.error("Error fetching books", e);
    }
}

async function saveBook() {
    const id = document.getElementById('editIndex').value;
    const fileInput = document.getElementById('bookImageFile');

    const formData = new FormData();
    if (id) formData.append('id', id);

    formData.append('title', document.getElementById('bookTitle').value);
    formData.append('author', document.getElementById('bookAuthor').value);
    formData.append('publisher', document.getElementById('bookPublisher').value);
    formData.append('category_id', document.getElementById('bookCategory').value);
    formData.append('price', document.getElementById('bookPrice').value);
    formData.append('old_price', document.getElementById('bookOldPrice').value);
    formData.append('discount', document.getElementById('bookDiscount').value);
    formData.append('stock', document.getElementById('bookStock')?.value ?? '0');
    formData.append('pages', document.getElementById('bookPages').value);
    formData.append('language', document.getElementById('bookLanguage').value);
    formData.append('publish_year', document.getElementById('bookYear').value);
    formData.append('isbn', document.getElementById('bookIsbn').value);
    formData.append('description', document.getElementById('bookDesc').value);

    // Existing paths if no new file is uploaded
    formData.append('existing_image', document.getElementById('bookImage').value);
    formData.append('existing_pdf', document.getElementById('bookPdf').value);

    // Check if new files are selected
    if (fileInput.files.length > 0) {
        formData.append('image', fileInput.files[0]);
    }

    const pdfInput = document.getElementById('bookPdfFile');
    if (pdfInput.files.length > 0) {
        formData.append('pdf_file', pdfInput.files[0]);
    }

    // We use POST for both Add and Edit when sending files (simpler for PHP)
    const url = '../api/books.php';

    try {
        const response = await fetch(url, {
            method: 'POST',
            body: formData
        });
        if (response.status === 403) {
            Swal.fire({
                title: 'انتهت الجلسة',
                text: 'يرجى تسجيل الدخول مرة أخرى كمسؤول.',
                icon: 'warning'
            }).then(() => window.location.href = 'login.html');
            return;
        }

        const result = await response.json();

        if (result.success) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('addBookModal'));
            modal.hide();
            document.getElementById('bookForm').reset();
            document.getElementById('editIndex').value = "";

            Swal.fire('تم النجاح', result.message, 'success');
            renderBooksTable();
            loadDashboardStats();
        } else {
            Swal.fire('خطأ', result.message || 'حدث خطأ غير معروف', 'error');
        }
    } catch (error) {
        console.error('Error in saveBook:', error);
        Swal.fire('خطأ', 'فشل في الاتصال بالسيرفر أو معالجة البيانات', 'error');
    }
}

function openAddModal() {
    document.getElementById('modalTitle').textContent = 'إضافة كتاب جديد';
    document.getElementById('editIndex').value = "";
    document.getElementById('bookForm').reset();

    // Explicitly reset hidden inputs and file labels
    document.getElementById('bookImage').value = "default.jpg";
    document.getElementById('bookPdf').value = "";
    document.getElementById('bookImageFile').value = "";
    document.getElementById('bookPdfFile').value = "";
    const stockInput = document.getElementById('bookStock');
    if (stockInput) stockInput.value = '';

    const modal = new bootstrap.Modal(document.getElementById('addBookModal'));
    modal.show();
}

function editBook(id) {
    const book = allBooks.find(b => b.id == id);
    if (!book) return;

    document.getElementById('modalTitle').textContent = 'تعديل كتاب';
    document.getElementById('editIndex').value = book.id;

    document.getElementById('bookTitle').value = book.title;
    document.getElementById('bookAuthor').value = book.author;
    document.getElementById('bookPublisher').value = book.publisher || "";
    document.getElementById('bookCategory').value = book.category_id;
    document.getElementById('bookPrice').value = book.price;
    document.getElementById('bookOldPrice').value = book.old_price || '';
    document.getElementById('bookDiscount').value = book.discount || '';
    // Some inputs may be missing in the UI depending on the page/modal state
    const stockEl = document.getElementById('bookStock');
    if (stockEl) stockEl.value = book.stock ?? '';

    const pagesEl = document.getElementById('bookPages');
    if (pagesEl) pagesEl.value = book.pages ?? 0;

    const languageEl = document.getElementById('bookLanguage');
    if (languageEl) languageEl.value = book.language || "العربية";

    const yearEl = document.getElementById('bookYear');
    if (yearEl) yearEl.value = book.publish_year ?? '';

    const isbnEl = document.getElementById('bookIsbn');
    if (isbnEl) isbnEl.value = book.isbn || "";

    const imageHiddenEl = document.getElementById('bookImage');
    if (imageHiddenEl) imageHiddenEl.value = book.image;

    const pdfHiddenEl = document.getElementById('bookPdf');
    if (pdfHiddenEl) pdfHiddenEl.value = book.pdf_file || "";

    const descEl = document.getElementById('bookDesc');
    if (descEl) descEl.value = book.description || "";

    // Reset file inputs
    document.getElementById('bookImageFile').value = "";
    document.getElementById('bookPdfFile').value = "";

    const modal = new bootstrap.Modal(document.getElementById('addBookModal'));
    modal.show();
}

async function deleteBook(id) {
    const result = await Swal.fire({
        title: 'هل أنت متأكد؟',
        text: "لن تتمكن من استعادة هذا الكتاب بعد الحذف!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef233c',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'نعم، احذف',
        cancelButtonText: 'إلغاء'
    });

    if (result.isConfirmed) {
        try {
            const response = await fetch(`../api/books.php?id=${id}`, { method: 'DELETE' });
            const resData = await response.json();
            if (resData.success) {
                Swal.fire('تم الحذف', 'تم حذف الكتاب بنجاح.', 'success');
                renderBooksTable();
                loadDashboardStats();
            }
        } catch (e) {
            Swal.fire('خطأ', 'فشل في حذف الكتاب', 'error');
        }
    }
}

