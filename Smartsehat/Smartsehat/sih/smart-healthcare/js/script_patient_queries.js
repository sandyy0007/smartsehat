// Simple filter functionality
document.getElementById('date-filter').addEventListener('change', filterQueries);
document.getElementById('urgency-filter').addEventListener('change', filterQueries);

function filterQueries() {
    const dateValue = document.getElementById('date-filter').value;
    const urgencyValue = document.getElementById('urgency-filter').value;
    const cards = document.querySelectorAll('.query-card');

    cards.forEach(card => {
        const date = card.querySelector('small').textContent.split(': ')[1];
        const urgency = card.querySelector('.urgency').textContent.toLowerCase();

        const dateMatch = !dateValue || date === dateValue;
        const urgencyMatch = urgencyValue === 'All' || urgency === urgencyValue.toLowerCase();

        if (dateMatch && urgencyMatch) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Respond button click (placeholder)
document.querySelectorAll('.respond-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        // Redirect to respond_solutions.html page
        window.location.href = 'respond_solutions.html';
    });
});

/*
// Listen for new patient messages from server
const socket = io();

socket.on('new-patient-message', (data) => {
    // Create a new query card element
    const container = document.querySelector('.queries-list');
    const card = document.createElement('div');
    card.className = 'query-card';

    const header = document.createElement('div');
    header.className = 'query-header';

    const patientName = data.patientName || 'Patient';
    const subject = data.subject || 'No Subject';

    const h3 = document.createElement('h3');
    h3.innerHTML = `<i class="icon">👤</i> Patient: ${patientName}`;

    const urgencySpan = document.createElement('span');
    urgencySpan.className = 'urgency medium'; // Default urgency
    urgencySpan.innerHTML = `<i class="icon">🟡</i> Medium`;

    header.appendChild(h3);
    header.appendChild(urgencySpan);

    const p = document.createElement('p');
    p.innerHTML = `<i class="icon">📝</i> Query: ${subject}`;

    const small = document.createElement('small');
    const date = new Date(data.timestamp);
    small.innerHTML = `<i class="icon">📅</i> Date: ${date.toISOString().split('T')[0]}`;

    const respondBtn = document.createElement('button');
    respondBtn.className = 'respond-btn';
    respondBtn.innerHTML = '<i class="icon">💬</i> Respond';
    respondBtn.addEventListener('click', () => {
        window.location.href = 'respond_solutions.html';
    });

    card.appendChild(header);
    card.appendChild(p);
    card.appendChild(small);
    card.appendChild(respondBtn);

    container.prepend(card);
});
*/
