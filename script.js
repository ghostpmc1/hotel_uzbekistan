"use strict";

const appData = {
    bookings: JSON.parse(localStorage.getItem('bookings')) || [],
    reviews: JSON.parse(localStorage.getItem('reviews')) || []
};

const languageManager = {
    lang: localStorage.getItem('lang') || 'ru',

    init() {
        const select = document.getElementById('language-select');
        if (select) {
            select.value = this.lang;
        }
        this.applyTranslations(this.lang);
    },

    changeLanguage(newLang) {
        this.lang = newLang;
        localStorage.setItem('lang', newLang);
        window.location.reload();
    },

    applyTranslations(lang) {
        if (typeof translations === 'undefined') return;
        const dict = translations[lang];
        if (!dict) return;

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (dict[key]) {
                el.textContent = dict[key];
            }
        });
    },

    get(key) {
        if (typeof translations === 'undefined' || !translations[this.lang]) return key;
        return translations[this.lang][key] || key;
    }
};

const themeManager = {
    theme: localStorage.getItem('theme') || 'light',
    toggleBtn: null,

    init() {
        this.toggleBtn = document.getElementById('theme-toggle-btn');
        this.applyTheme(this.theme);
    },

    toggle() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', this.theme);
        this.applyTheme(this.theme);
    },

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        
        if (this.toggleBtn) {
            const icon = this.toggleBtn.querySelector('i');
            if (theme === 'dark') {
                icon.className = 'fas fa-sun';
            } else {
                icon.className = 'fas fa-moon';
            }
        }
    }
};

const authManager = {
    modal: document.getElementById('auth-modal'),

    openModal() {
        if (this.modal) this.modal.style.display = 'flex';
    },

    closeModal() {
        if (this.modal) this.modal.style.display = 'none';
    },

    handleSubmit(event) {
        event.preventDefault();

        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        if (username.toLowerCase() === 'admin' && password === '2802') {
            localStorage.setItem('isAdmin', 'true');
            alert(languageManager.get('alert_admin'));
            window.location.href = 'admin.html'; 
        } else if (username.toLowerCase() === 'user' && password === '1234') {
            localStorage.setItem('isGuest', 'true');
            localStorage.setItem('guestName', 'Тестовый Гость');
            alert(languageManager.get('alert_guest'));
            window.location.reload();
        } else {
            alert(languageManager.get('alert_fail'));
        }
    }
};

const bookingManager = {
    modal: document.getElementById('booking-modal'),

    goToPayment(roomType) {
        const isLoggedIn = localStorage.getItem('isAdmin') === 'true' || localStorage.getItem('isGuest') === 'true';

        if (!isLoggedIn) {
            alert(languageManager.get('alert_need_login'));
            authManager.openModal();
            return;
        }

        window.location.href = 'payment.html?room=' + encodeURIComponent(roomType);
    },

    initPaymentPage() {
        const params = new URLSearchParams(window.location.search);
        const roomType = params.get('room');
        if (roomType) {
            const titleEl = document.getElementById('booking-modal-title');
            if (titleEl) {
                titleEl.textContent = `${languageManager.get('book_title')}: ${roomType}`;
            }
            const roomTypeInput = document.getElementById('selected-room-type');
            if (roomTypeInput) {
                roomTypeInput.value = roomType;
            }
        }
    },

    openModal(roomType) {
        const isLoggedIn = localStorage.getItem('isAdmin') === 'true' || localStorage.getItem('isGuest') === 'true';

        if (!isLoggedIn) {
            alert(languageManager.get('alert_need_login'));
            authManager.openModal();
            return;
        }

        const titleEl = document.getElementById('booking-modal-title');
        if (titleEl) titleEl.textContent = `${languageManager.get('book_title')}: ${roomType}`;
        const roomTypeInput = document.getElementById('selected-room-type');
        if (roomTypeInput) roomTypeInput.value = roomType;
        if (this.modal) this.modal.style.display = 'flex';
    },

    closeModal() {
        if (this.modal) this.modal.style.display = 'none';
    },

    handleSubmit(event) {
        event.preventDefault();

        const selectedDateStr = document.getElementById('checkin-date').value;
        const selectedDate = new Date(selectedDateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Only compare date part

        if (selectedDate < today) {
            alert(languageManager.get('alert_past_date'));
            return;
        }

        const newBooking = {
            id: Date.now(),
            room: document.getElementById('selected-room-type').value,
            bed: document.getElementById('bed-type').value,
            name: document.getElementById('guest-name').value,
            email: document.getElementById('guest-email').value,
            date: selectedDateStr,
            status: 'Оплачено'
        };

        const submitBtn = event.target.querySelector('button[type="submit"]');
        const overlay = document.getElementById('payment-overlay');
        const loader = document.getElementById('payment-loader');
        const success = document.getElementById('payment-success');
        const statusText = document.getElementById('payment-status-text');

        this.closeModal();
        overlay.style.display = 'flex';
        loader.style.display = 'block';
        success.style.display = 'none';
        statusText.textContent = languageManager.get('payment_processing');

        setTimeout(() => {
            loader.style.display = 'none';
            success.style.display = 'block';
            statusText.textContent = languageManager.get('payment_success');
            
            appData.bookings.push(newBooking);
            localStorage.setItem('bookings', JSON.stringify(appData.bookings));

            setTimeout(() => {
                overlay.style.display = 'none';
                event.target.reset();
            }, 2500);
        }, 2000);
    },

    handlePaymentPageSubmit(event) {
        event.preventDefault();

        const selectedDateStr = document.getElementById('checkin-date').value;
        const selectedDate = new Date(selectedDateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            alert(languageManager.get('alert_past_date'));
            return;
        }

        const newBooking = {
            id: Date.now(),
            room: document.getElementById('selected-room-type').value,
            bed: document.getElementById('bed-type').value,
            name: document.getElementById('guest-name').value,
            email: document.getElementById('guest-email').value,
            date: selectedDateStr,
            status: 'Оплачено'
        };

        const overlay = document.getElementById('payment-overlay');
        const loader = document.getElementById('payment-loader');
        const success = document.getElementById('payment-success');
        const statusText = document.getElementById('payment-status-text');

        overlay.style.display = 'flex';
        loader.style.display = 'block';
        success.style.display = 'none';
        statusText.textContent = languageManager.get('payment_processing');

        setTimeout(() => {
            loader.style.display = 'none';
            success.style.display = 'block';
            statusText.textContent = languageManager.get('payment_success');
            
            appData.bookings.push(newBooking);
            localStorage.setItem('bookings', JSON.stringify(appData.bookings));

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        }, 2000);
    }
};

const reviewManager = {
    modal: document.getElementById('review-modal'),
    container: document.getElementById('dynamic-reviews-container'),

    openModal() {
        this.modal.style.display = 'flex';
    },

    closeModal() {
        this.modal.style.display = 'none';
    },

    handleSubmit(event) {
        event.preventDefault();

        const name = document.getElementById('review-author').value;
        const text = document.getElementById('review-message').value;
        const rating = document.getElementById('review-rating').value;

        const newReview = {
            author: name,
            message: text,
            stars: parseInt(rating)
        };

        appData.reviews.push(newReview);
        localStorage.setItem('reviews', JSON.stringify(appData.reviews));

        this.renderNewReview(newReview);
        this.closeModal();
        event.target.reset();
    },

    renderNewReview(review) {
        const starsStr = '★'.repeat(review.stars) + '☆'.repeat(5 - review.stars);
        
        const cardHTML = `
            <div class="testimonial-card">
                <div class="testimonial-card__rating">${starsStr}</div>
                <p class="testimonial-card__text">"${review.message}"</p>
                <div class="testimonial-card__author">- ${review.author}</div>
            </div>
        `;
        
        this.container.insertAdjacentHTML('afterbegin', cardHTML);
    },

    init() {
        if (!this.container) return;
        appData.reviews.forEach(review => this.renderNewReview(review));
    }
};

const menuManager = {
    nav: document.querySelector('.main-header__navigation'),
    btn: document.getElementById('mobile-menu-btn'),

    toggle() {
        this.nav.classList.toggle('main-header__navigation--active');
        const icon = this.btn.querySelector('i');
        if (this.nav.classList.contains('main-header__navigation--active')) {
            icon.className = 'fas fa-times';
        } else {
            icon.className = 'fas fa-bars';
        }
    },

    close() {
        this.nav.classList.remove('main-header__navigation--active');
        const icon = this.btn.querySelector('i');
        icon.className = 'fas fa-bars';
    }
};

window.addEventListener('click', (event) => {
    if (event.target.classList.contains('modal-overlay')) {
        authManager.closeModal();
        bookingManager.closeModal();
        reviewManager.closeModal();
    }
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        menuManager.close();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

document.addEventListener('DOMContentLoaded', () => {
    languageManager.init();
    themeManager.init();
    reviewManager.init();
    
    if (window.location.pathname.includes('payment.html')) {
        bookingManager.initPaymentPage();
    }
    
    if (localStorage.getItem('isAdmin') === 'true' || localStorage.getItem('isGuest') === 'true') {
        const logoutBtn = document.getElementById('header-logout-btn');
        if (logoutBtn) logoutBtn.style.display = 'inline-block';
        
        const mobileLogout = document.getElementById('mobile-logout-item');
        if (mobileLogout) mobileLogout.style.display = 'block';
    }

    if (localStorage.getItem('isAdmin') === 'true') {
        const loginBtn = document.getElementById('header-login-btn');
        const mobileLoginBtn = document.getElementById('mobile-login-link');
        
        if (loginBtn) {
            loginBtn.setAttribute('data-i18n', 'admin_panel');
            loginBtn.textContent = languageManager.get('admin_panel');
            loginBtn.onclick = () => window.location.href = 'admin.html';
        }
        if (mobileLoginBtn) {
            mobileLoginBtn.setAttribute('data-i18n', 'admin_panel');
            mobileLoginBtn.textContent = languageManager.get('admin_panel');
            mobileLoginBtn.onclick = () => window.location.href = 'admin.html';
        }
    } else if (localStorage.getItem('isGuest') === 'true') {
        const guestName = localStorage.getItem('guestName');
        const loginBtn = document.getElementById('header-login-btn');
        const mobileLoginBtn = document.querySelector('.mobile-only .navigation-list__link');
        
        if (loginBtn) {
            loginBtn.setAttribute('data-i18n', 'my_profile');
            loginBtn.textContent = languageManager.get('my_profile');
            loginBtn.onclick = () => alert(`${languageManager.get('my_profile')}: ${guestName}\nЗдесь могла бы быть ваша статистика!`);
        }
        if (mobileLoginBtn) {
            mobileLoginBtn.setAttribute('data-i18n', 'my_profile');
            mobileLoginBtn.textContent = languageManager.get('my_profile');
        }
    }

    const cardInput = document.getElementById('card-number');
    if (cardInput) {
        cardInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/g, '');
            let formatted = value.match(/.{1,4}/g)?.join(' ') || '';
            e.target.value = formatted;
        });
    }

    const expiryInput = document.getElementById('card-expiry');
    if (expiryInput) {
        expiryInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\//g, '').replace(/[^0-9]/g, '');
            if (value.length > 2) {
                e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
            } else {
                e.target.value = value;
            }
        });
    }
});

function logout() {
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('isGuest');
    localStorage.removeItem('guestName');
    window.location.reload();
}
