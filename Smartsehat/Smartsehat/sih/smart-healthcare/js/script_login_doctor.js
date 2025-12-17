document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.querySelector('.login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            // Here you would normally validate credentials and authenticate
            // For now, redirect to doctor dashboard on form submit
            window.location.href = 'dashboard_doctor.html';
        });
    }
});
