// JavaScript for dashboard_doctor.html
document.addEventListener('DOMContentLoaded', () => {
    // Add some interactivity, e.g., animate cards on load
    const cards = document.querySelectorAll('.dashboard-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 200);
    });

    // Video Call Functionality
    const socket = io(); // Connect to server
    let localStream;
    let pc;
    let currentPatientSocketId;

    socket.emit('register-doctor', { name: 'Dr. Smith', specialties: ['General'] }); // Register as doctor

    // Call UI elements
    const videoCallSection = document.getElementById('video-call-section');
    const callTypeH2 = document.getElementById('call-type');
    const doctorVideo = document.getElementById('doctorVideo');
    const localVideo = document.getElementById('localVideo');
    const acceptCallBtn = document.getElementById('accept-call-btn');
    const endCallBtn = document.getElementById('end-call-btn');
    let currentCallType = null;

    // Notifications container and bell
    const notificationsContainer = document.getElementById('notifications-container');
    const notificationBell = document.getElementById('doctor-notification-bell');
    let notificationsVisible = false;

    // Toggle notifications container visibility
    notificationBell.addEventListener('click', () => {
        notificationsVisible = !notificationsVisible;
        notificationsContainer.style.display = notificationsVisible ? 'flex' : 'none';
    });

    // Function to add a notification
    function addNotification(message, type = 'info', timeout = 5000) {
        const notification = document.createElement('div');
        notification.classList.add('notification');
        notification.textContent = message;

        // Add notification to container
        notificationsContainer.appendChild(notification);

        // Auto-remove after timeout
        setTimeout(() => {
            notification.classList.add('fade-out');
            notification.addEventListener('transitionend', () => {
                notification.remove();
            });
        }, timeout);
    }

    // Update existing incoming call notification logic to use new notification system
    socket.on('incoming-request', (data) => {
        currentPatientSocketId = data.patientSocketId;
        currentCallType = data.callType;
        callTypeH2.textContent = `Incoming ${data.callType.charAt(0).toUpperCase() + data.callType.slice(1)} Call from ${data.patientInfo.name || 'Unknown'}`;
        videoCallSection.style.display = 'block';
        if (data.callType === 'video') {
            doctorVideo.style.display = 'block';
        } else {
            doctorVideo.style.display = 'none';
        }
        addNotification(`Incoming ${data.callType} call from ${data.patientInfo.name || 'Unknown'}`, 'info', 5000);

        const patientNameDiv = document.getElementById('patient-name-display');
        if (!patientNameDiv) {
            const newPatientNameDiv = document.createElement('div');
            newPatientNameDiv.id = 'patient-name-display';
            newPatientNameDiv.textContent = `Patient: ${data.patientInfo.name || 'Unknown'}`;
            newPatientNameDiv.style.fontSize = '1.5em';
            newPatientNameDiv.style.fontWeight = 'bold';
            newPatientNameDiv.style.textAlign = 'center';
            newPatientNameDiv.style.marginTop = '20px';
            videoCallSection.appendChild(newPatientNameDiv);
        } else {
            patientNameDiv.textContent = `Patient: ${data.patientInfo.name || 'Unknown'}`;
        }
        if (data.patientInfo.location) {
            let locationDiv = document.getElementById('patient-location-display');
            if (!locationDiv) {
                locationDiv = document.createElement('div');
                locationDiv.id = 'patient-location-display';
                locationDiv.style.fontSize = '1.2em';
                locationDiv.style.textAlign = 'center';
                locationDiv.style.marginTop = '5px';
                videoCallSection.appendChild(locationDiv);
            }
            locationDiv.textContent = `Location: ${data.patientInfo.location}`;
        }
    });

    acceptCallBtn.addEventListener('click', async () => {
        socket.emit('accept-request', { patientSocketId: currentPatientSocketId });
        acceptCallBtn.style.display = 'none';
        endCallBtn.style.display = 'inline';

        pc = new RTCPeerConnection();
        try {
            localStream = await navigator.mediaDevices.getUserMedia({ video: currentCallType === 'video', audio: true });
            localVideo.srcObject = localStream;
            pc.addStream(localStream);

            pc.onicecandidate = (event) => {
                if (event.candidate) {
                    socket.emit('webrtc-ice', { to: currentPatientSocketId, candidate: event.candidate });
                }
            };

            pc.onaddstream = (event) => {
                if (currentCallType === 'video') {
                    doctorVideo.srcObject = event.stream;
                }
            };
        } catch (err) {
            alert('Error accessing media: ' + err.message);
        }
    });

    endCallBtn.addEventListener('click', () => {
        socket.emit('end-session', { peerSocketId: currentPatientSocketId });
        if (localStream) localStream.getTracks().forEach(track => track.stop());
        if (pc) pc.close();
        doctorVideo.srcObject = null;
        const patientNameDiv = document.getElementById('patient-name-display');
        if (patientNameDiv) patientNameDiv.remove();
        videoCallSection.style.display = 'none';
        acceptCallBtn.style.display = 'inline';
        endCallBtn.style.display = 'none';
    });

    socket.on('session-ended', () => {
        if (localStream) localStream.getTracks().forEach(track => track.stop());
        if (pc) pc.close();
        doctorVideo.srcObject = null;
        const patientNameDiv = document.getElementById('patient-name-display');
        if (patientNameDiv) patientNameDiv.remove();
        videoCallSection.style.display = 'none';
        acceptCallBtn.style.display = 'inline';
        endCallBtn.style.display = 'none';
    });

    socket.on('webrtc-offer', async (data) => {
        try {
            await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socket.emit('webrtc-answer', { to: data.from, sdp: pc.localDescription });
        } catch (error) {
            console.error('Error handling offer:', error);
        }
    });

    socket.on('webrtc-answer', async (data) => {
        try {
            await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
        } catch (error) {
            console.error('Error handling answer:', error);
        }
    });

    socket.on('webrtc-ice', (data) => {
        pc.addIceCandidate(new RTCIceCandidate(data.candidate));
    });

   
});

 // Profile Dropdown Functionality
    const profileButton = document.getElementById('doctor-profile-button');
    const profileDropdown = document.getElementById('doctor-profile-dropdown');
    let dropdownVisible = false;

    if (profileButton && profileDropdown) {
        profileButton.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownVisible = !dropdownVisible;
            profileDropdown.style.display = dropdownVisible ? 'block' : 'none';
        });

        // Handle dropdown item clicks
        profileDropdown.addEventListener('click', (e) => {
            e.stopPropagation();
            const action = e.target.getAttribute('data-action');
            if (action) {
                switch (action) {
                    case 'edit-profile':
                        window.location.href = 'doctor_profile.html';
                        break;
                    case 'manage-preferences':
                        window.location.href = 'manage_preferences.html';
                        break;
                    case 'notifications':
                        window.location.href = 'doctor_notifications.html';
                        break;
                    case 'logout':
                        if (confirm('Are you sure you want to logout?')) {
                            window.location.href = 'index.html';
                        }
                        break;
                }
                dropdownVisible = false;
                profileDropdown.style.display = 'none';
            }
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', () => {
            if (dropdownVisible) {
                dropdownVisible = false;
                profileDropdown.style.display = 'none';
            }
        });
    }
