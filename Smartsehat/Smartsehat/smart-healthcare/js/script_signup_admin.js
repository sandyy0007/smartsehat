// JavaScript for signup_admin.html
document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('.signup-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Signup successful! Please login.');
        window.location.href = 'login_admin.html';
    });
});
