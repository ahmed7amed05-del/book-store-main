// auth.js
// Handles user authentication state

const auth = {
    // Check if user is logged in
    isLoggedIn: function () {
        return localStorage.getItem('isLoggedIn') === 'true';
    },

    // Get current user info
    getUser: function () {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    },

    // Login user
    login: async function (email, password) {
        try {
            const response = await fetch('../api/auth.php?action=login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const result = await response.json();
            
            if (result.success) {
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('currentUser', JSON.stringify(result.user));
                return result.user;
            }
            return null;
        } catch (error) {
            console.error('Login error:', error);
            return null;
        }
    },

    // Register user
    register: async function (fullname, email, password) {
        try {
            const response = await fetch('../api/auth.php?action=register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fullname, email, password })
            });
            return await response.json();
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: 'حدث خطأ في الاتصال بالسيرفر' };
        }
    },

    // Logout user
    logout: function () {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('currentUser');
        window.location.reload();
    }
};

// Update UI based on auth state
function updateAuthUI() {
    const navActions = document.querySelector('.nav-actions');
    if (!navActions) return;

    if (auth.isLoggedIn()) {
        const user = auth.getUser();
        // Replace "Login" and "New Account" with Account Dropdown
        navActions.innerHTML = `
            <a href="javascript:void(0)" class="nav-icon me-2" onclick="toggleDarkMode()" title="تغيير المظهر">
                <i class="fas ${document.body.classList.contains('dark-theme') ? 'fa-sun' : 'fa-moon'}" id="theme-icon"></i>
            </a>
            <a href="#" class="nav-icon position-relative me-2" data-bs-toggle="offcanvas"
                data-bs-target="#cartOffcanvas" title="سلة المشتريات">
                <i class="fas fa-shopping-cart"></i>
                <span class="cart-badge badge rounded-pill bg-danger position-absolute top-0 start-100 translate-middle"
                    style="font-size: 0.6rem; display: none;">0</span>
            </a>
            <div class="dropdown">
                <button class="btn btn-nav-primary dropdown-toggle d-flex align-items-center gap-2" type="button" id="accountDropdown" data-bs-toggle="dropdown" aria-expanded="false" style="padding: 8px 20px;">
                    <i class="fas fa-user-circle fs-5"></i>
                    <span>حسابي</span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow-lg border-0 mt-2" aria-labelledby="accountDropdown" style="border-radius: 15px; min-width: 220px; padding: 10px;">
                    <li class="px-3 py-2 mb-2 border-bottom">
                        <p class="mb-0 fw-bold text-primary">${user.fullname}</p>
                        <small class="text-muted">${user.email}</small>
                        ${user.role === 'admin' ? '<br><span class="badge bg-danger mt-1">مسؤول النظام</span>' : ''}
                    </li>
                    ${user.role === 'admin' ? '<li><a class="dropdown-item rounded-3 py-2 mb-1 text-primary" href="admin.html"><i class="fas fa-chart-line ms-2"></i> لوحة التحكم</a></li>' : ''}
                    <li><a class="dropdown-item rounded-3 py-2 mb-1" href="#" onclick="showAccountData()"><i class="fas fa-id-card ms-2"></i> بيانات الحساب</a></li>
                    <li><a class="dropdown-item rounded-3 py-2 mb-1" href="my-library.html"><i class="fas fa-book ms-2"></i> مكتبتي الرقمية</a></li>
                    <li><a class="dropdown-item rounded-3 py-2 mb-1" href="my-orders.html"><i class="fas fa-shopping-bag ms-2"></i> تاريخ طلباتي</a></li>

                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item rounded-3 py-2 text-danger" href="#" onclick="auth.logout()"><i class="fas fa-sign-out-alt ms-2"></i> تسجيل خروج</a></li>
                </ul>
            </div>
        `;
        // Re-run updateCartBadge because we just replaced the innerHTML
        if (typeof updateCartBadge === 'function') updateCartBadge();
    } else {
        // Logged out UI - add toggle here too
        navActions.innerHTML = `
            <a href="javascript:void(0)" class="nav-icon me-3" onclick="toggleDarkMode()" title="تغيير المظهر">
                <i class="fas ${document.body.classList.contains('dark-theme') ? 'fa-sun' : 'fa-moon'}" id="theme-icon"></i>
            </a>
            <a href="sign.html" class="btn-nav-primary me-3"
                style="background: var(--secondary-color); color: #0a192f !important; font-weight: 800;">حساب جديد</a>
            <a href="#" class="nav-icon position-relative me-3" data-bs-toggle="offcanvas"
                data-bs-target="#cartOffcanvas" title="سلة المشتريات">
                <i class="fas fa-shopping-cart"></i>
                <span class="cart-badge badge rounded-pill bg-danger position-absolute top-0 start-100 translate-middle"
                    style="font-size: 0.6rem; display: none;">0</span>
            </a>
            <a href="login.html" class="nav-icon" title="تسجيل الدخول">
                <i class="fas fa-user"></i>
            </a>
        `;
    }
}

// Dark Mode Toggle Logic
function toggleDarkMode() {
    const isDark = document.body.classList.toggle('dark-theme');
    localStorage.setItem('darkTheme', isDark);

    // Update icons across the page
    const icons = document.querySelectorAll('#theme-icon');
    icons.forEach(icon => {
        if (isDark) {
            icon.classList.replace('fa-moon', 'fa-sun');
        } else {
            icon.classList.replace('fa-sun', 'fa-moon');
        }
    });

    // Sync checkbox if it still exists anywhere
    const toggle = document.getElementById('darkModeToggle');
    if (toggle) toggle.checked = isDark;
}

// Apply Dark Mode on load
(function applyInitialTheme() {
    const savedTheme = localStorage.getItem('darkTheme');
    if (savedTheme === 'true') {
        document.body.classList.add('dark-theme');
    }
})();

// Helper Functions for Modals
function showAccountData() {
    const user = auth.getUser();
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            title: '📅 بيانات الحساب',
            html: `
                <div class="text-start">
                    <p class="mb-2"><strong>الاسم:</strong> ${user.fullname}</p>
                    <p class="mb-2"><strong>البريد الإلكتروني:</strong> ${user.email}</p>
                    <p class="mb-0"><strong>تاريخ الانضمام:</strong> 2025</p>
                </div>
            `,
            icon: 'info',
            confirmButtonText: 'حسناً',
            confirmButtonColor: 'var(--primary-color)'
        });
    } else {
        alert(`📅 بيانات الحساب:\n\nالاسم: ${user.fullname}\nالبريد الإلكتروني: ${user.email}\nتاريخ الانضمام: 2025`);
    }
}




// Smooth scrolling for anchor links (like #about)
document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link && link.hash && link.hash === '#about' && window.location.pathname.includes('home.html' || window.location.pathname === '/')) {
        const target = document.querySelector(link.hash);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
});

document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
});
