// JavaScript specific to login_patient.html
document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('.login-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            // Simulate login
            window.location.href = './dashboard_patient.html';
        });
    }
});
