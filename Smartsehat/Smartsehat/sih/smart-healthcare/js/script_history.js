// JavaScript for history.html
document.addEventListener('DOMContentLoaded', () => {
    // Static history data
    const historyData = [
        { title: 'Blood Test Report', date: '2023-01-01', medicines: 'Paracetamol, Ibuprofen', doctor: 'Dr. Smith', details: 'Routine blood check. All parameters normal.' },
        { title: 'X-Ray Chest', date: '2023-02-15', medicines: 'Antibiotics', doctor: 'Dr. Johnson', details: 'Chest X-ray for cough. Mild infection detected.' },
        { title: 'Dental Checkup', date: '2023-03-20', medicines: 'Painkillers', doctor: 'Dr. Lee', details: 'Teeth cleaning and checkup. No issues found.' },
        { title: 'Eye Examination', date: '2023-04-10', medicines: 'Eye drops', doctor: 'Dr. Patel', details: 'Vision test. Prescribed glasses.' },
        { title: 'Cardiac Check', date: '2023-05-05', medicines: 'Beta-blockers', doctor: 'Dr. Gupta', details: 'ECG and stress test. Heart health good.' }
    ];

    const historyList = document.getElementById('history-list');

    // Function to render history items
    function renderHistory() {
        historyList.innerHTML = '';
        historyData.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'history-item';
            itemDiv.innerHTML = `
                <h3>${item.title}</h3>
                <p><strong>Date:</strong> ${item.date}</p>
                <p><strong>Medicines:</strong> ${item.medicines}</p>
                <p><strong>Doctor:</strong> ${item.doctor}</p>
                <div class="details" style="display: none;">${item.details}</div>
            `;
            itemDiv.addEventListener('click', () => {
                const details = itemDiv.querySelector('.details');
                details.style.display = details.style.display === 'none' ? 'block' : 'none';
            });
            historyList.appendChild(itemDiv);
        });
    }

    // Load history
    renderHistory();
});
