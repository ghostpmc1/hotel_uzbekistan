"use strict";

if (localStorage.getItem('isAdmin') !== 'true') {
    alert("Доступ запрещен. Пожалуйста, авторизуйтесь.");
    window.location.href = 'index.html';
}

const AdminDashboard = {
    bookings: JSON.parse(localStorage.getItem('bookings')) || [],
    reviews: JSON.parse(localStorage.getItem('reviews')) || [],
    tableBody: document.getElementById('admin-bookings-table'),
    reviewsTableBody: document.getElementById('admin-reviews-table'),
    totalCountEl: document.getElementById('count-total'),
    currentTheme: localStorage.getItem('theme') || 'light',

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', this.currentTheme);
        this.applyTheme();
    },

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        const link = document.getElementById('admin-theme-toggle-link');
        if (link) {
            if (this.currentTheme === 'dark') {
                link.innerHTML = '<i class="fas fa-sun"></i> Светлая тема';
            } else {
                link.innerHTML = '<i class="fas fa-moon"></i> Темная тема';
            }
        }
    },

    renderTable() {
        this.tableBody.innerHTML = '';
        this.totalCountEl.textContent = this.bookings.length;

        if (this.bookings.length === 0) {
            this.tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Данные отсутствуют</td></tr>';
        } else {
            this.bookings.forEach((booking, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${booking.name}</td>
                    <td>${booking.email}</td>
                    <td>${booking.date}</td>
                    <td><span style="background: #eee; color: #333; padding: 4px 8px; border-radius: 4px;">${booking.room || 'Не указан'}</span></td>
                    <td>${booking.bed || 'Не указан'}</td>
                    <td><span style="background: #e3f2fd; color: #1976d2; padding: 4px 8px; border-radius: 4px;">${booking.status || 'Оплачено'}</span></td>
                    <td>
                        <button onclick="AdminDashboard.deleteBooking(${index})" 
                                style="background: #ff7675; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">
                            Удалить
                        </button>
                    </td>
                `;
                this.tableBody.appendChild(row);
            });
        }
        
        this.renderReviews();
    },

    renderReviews() {
        if (!this.reviewsTableBody) return;
        this.reviewsTableBody.innerHTML = '';

        if (this.reviews.length === 0) {
            this.reviewsTableBody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Отзывы отсутствуют</td></tr>';
            return;
        }

        this.reviews.forEach((review, index) => {
            const row = document.createElement('tr');
            const starsStr = '★'.repeat(review.stars || 5) + '☆'.repeat(5 - (review.stars || 5));
            row.innerHTML = `
                <td>${review.author}</td>
                <td style="color: var(--primary-color);">${starsStr}</td>
                <td>${review.message}</td>
                <td>
                    <button onclick="AdminDashboard.deleteReview(${index})" 
                            style="background: #ff7675; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">
                        Удалить
                    </button>
                </td>
            `;
            this.reviewsTableBody.appendChild(row);
        });
    },



    deleteBooking(index) {
        if (confirm("Вы уверены, что хотите удалить эту запись бронирования?")) {
            this.bookings.splice(index, 1);
            localStorage.setItem('bookings', JSON.stringify(this.bookings));
            this.renderTable();
        }
    },

    deleteReview(index) {
        if (confirm("Вы уверены, что хотите удалить этот отзыв?")) {
            this.reviews.splice(index, 1);
            localStorage.setItem('reviews', JSON.stringify(this.reviews));
            this.renderReviews();
        }
    },

    init() {
        this.applyTheme();
        this.renderTable();
    }
};

function logout() {
    localStorage.removeItem('isAdmin');
    window.location.href = 'index.html';
}

document.addEventListener('DOMContentLoaded', () => {
    AdminDashboard.init();
});
