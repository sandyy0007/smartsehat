document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.dashboard-card').forEach(card => {
        card.addEventListener('click', () => {
            const target = card.getAttribute('data-page');
            if (target) {
                // Add fade out effect
                document.body.classList.add('fade-out');
                setTimeout(() => {
                    window.location.href = target;
                }, 500); // Match CSS transition time
            }
        });
    });

    const emergencyBtn = document.querySelector('.emergency-btn');
    if (emergencyBtn) {
        emergencyBtn.addEventListener('click', () => {
            alert('Emergency contact activated! Calling saved contact...');
            // Here you can add real call/SMS functionality if backend is connected

            // Emit emergency event to server with patient info and location (mocked here)
            socket.emit('patient-emergency', {
                patientId: 'patient123', // Replace with actual patient ID
                location: { lat: 28.6139, lng: 77.2090 }, // Example: Delhi coordinates
                status: 'serious'
            });

            // Show message to user
            alert('Emergency alert sent to nearest hospital and ambulance dispatched.');
        });
    }

    // Video Call Functionality
    const socket = io(); // Connect to server
    let localStream;
    let pc;
    let currentDoctorSocketId;
    const videoCallCard = document.getElementById('video-call-card');
    const callControls = document.getElementById('call-controls');
    const startCallBtn = document.getElementById('start-call-btn');
    const endCallBtn = document.getElementById('end-call-btn');
    const callStatus = document.getElementById('call-status');
    const localVideo = document.getElementById('localVideo');

    socket.emit('register-patient', { name: 'John Doe', location: 'Delhi, India' }); // Register as patient

    videoCallCard.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent navigation
        callControls.style.display = 'block';
    });

    startCallBtn.addEventListener('click', async () => {
        try {
            localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
            localVideo.srcObject = localStream;
            pc = new RTCPeerConnection();
            pc.addStream(localStream);
            pc.onicecandidate = (event) => {
                if (event.candidate) {
                    socket.emit('webrtc-ice', { to: currentDoctorSocketId, candidate: event.candidate });
                }
            };
            socket.emit('request-doctor', { specialty: null, questionText: 'Video call request' });
            callStatus.textContent = 'Requesting doctor...';
            startCallBtn.disabled = true;
        } catch (error) {
            console.error('Error starting call:', error);
        }
    });

    socket.on('request-sent', (data) => {
        if (data.status === 'pending') {
            callStatus.textContent = 'Waiting for doctor to accept...';
        } else {
            callStatus.textContent = 'Queued for doctor...';
        }
    });

    socket.on('request-accepted', (data) => {
        currentDoctorSocketId = data.doctorSocketId;
        callStatus.textContent = 'Doctor accepted. Starting call...';
        // Create offer
        pc.createOffer().then(offer => {
            pc.setLocalDescription(offer);
            socket.emit('webrtc-offer', { to: currentDoctorSocketId, sdp: offer });
        });
        startCallBtn.style.display = 'none';
        endCallBtn.style.display = 'inline';
    });

    socket.on('request-declined', () => {
        callStatus.textContent = 'Call declined.';
        startCallBtn.disabled = false;
    });

    endCallBtn.addEventListener('click', () => {
        socket.emit('end-session', { peerSocketId: currentDoctorSocketId });
        if (localStream) localStream.getTracks().forEach(track => track.stop());
        if (pc) pc.close();
        localVideo.srcObject = null;
        callControls.style.display = 'none';
        startCallBtn.style.display = 'inline';
        endCallBtn.style.display = 'none';
        startCallBtn.disabled = false;
        callStatus.textContent = '';
    });

    socket.on('session-ended', () => {
        if (localStream) localStream.getTracks().forEach(track => track.stop());
        if (pc) pc.close();
        localVideo.srcObject = null;
        callControls.style.display = 'none';
        startCallBtn.style.display = 'inline';
        endCallBtn.style.display = 'none';
        startCallBtn.disabled = false;
        callStatus.textContent = '';
    });

    // WebRTC handlers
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
    const profileButton = document.getElementById('admin-profile-button');
    const profileDropdown = document.getElementById('admin-profile-dropdown');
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
                    window.location.href = 'edit_profile.html';
                    break;
                case 'manage-preferences':
                    window.location.href = 'manage_preferences.html';
                    break;
                case 'notifications':
                    window.location.href = 'patient_notifications.html';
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

