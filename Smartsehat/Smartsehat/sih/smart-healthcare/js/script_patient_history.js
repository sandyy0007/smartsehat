// JavaScript for patient_history.html
document.addEventListener('DOMContentLoaded', () => {
    // Static patient history data
    const patientHistories = {
        'john-doe': {
            name: 'John Doe',
            history: [
                { title: 'Annual Checkup', date: '2023-01-15', medicines: 'Multivitamins', details: 'Routine checkup. All vitals normal.' },
                { title: 'Flu Treatment', date: '2023-03-10', medicines: 'Antiviral meds', details: 'Treated for seasonal flu.' }
            ]
        },
        'jane-smith': {
            name: 'Jane Smith',
            history: [
                { title: 'Dermatology Visit', date: '2023-02-20', medicines: 'Creams', details: 'Skin condition treatment.' },
                { title: 'Blood Test', date: '2023-04-05', medicines: 'Iron supplements', details: 'Anemia detected and treated.' }
            ]
        },
        'alex-johnson': {
            name: 'Alex Johnson',
            history: [
                { title: 'Orthopedic Consultation', date: '2023-05-12', medicines: 'Pain relievers', details: 'Knee pain assessment.' }
            ]
        }
    };

    const patientSelect = document.getElementById('patient-select');
    const historyDisplay = document.getElementById('history-display');
    const patientName = document.getElementById('patient-name');
    const historyList = document.getElementById('history-list');

    patientSelect.addEventListener('change', (e) => {
        const patientId = e.target.value;
        if (patientId && patientHistories[patientId]) {
            const patient = patientHistories[patientId];
            patientName.textContent = patient.name;
            renderHistory(patient.history);
            historyDisplay.style.display = 'block';
        } else {
            historyDisplay.style.display = 'none';
        }
    });

    // Function to render history items
    function renderHistory(history) {
        historyList.innerHTML = '';
        history.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'history-item';
            itemDiv.innerHTML = `
                <h3>${item.title}</h3>
                <p><strong>Date:</strong> ${item.date}</p>
                <p><strong>Medicines:</strong> ${item.medicines}</p>
                <div class="details" style="display: none;">${item.details}</div>
            `;
            itemDiv.addEventListener('click', () => {
                const details = itemDiv.querySelector('.details');
                details.style.display = details.style.display === 'none' ? 'block' : 'none';
            });
            historyList.appendChild(itemDiv);
        });
    }
});
