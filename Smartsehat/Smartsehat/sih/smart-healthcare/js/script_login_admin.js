// JavaScript for login_admin.html
document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('.login-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Login successful!');
        window.location.href = 'dashboard_admin.html';
    });
});
