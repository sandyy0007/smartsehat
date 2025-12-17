// JavaScript specific to signup_patient.html
document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('.signup-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            // Simulate signup
            window.location.href = './login_patient.html';
        });
    }
});
