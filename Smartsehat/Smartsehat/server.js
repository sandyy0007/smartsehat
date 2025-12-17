// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));
app.use('/smart-healthcare', express.static(path.join(__dirname, 'smart-healthcare')));

// In-memory pools (for demo). In production use DB.
const doctors = {}; // socketId -> { socketId, name, specialties, available }
const waitingPatients = []; // { socketId, patientInfo, requestedSpecialty }
const hospitals = [
  { id: 'hospital1', name: 'AIIMS Delhi', location: { lat: 28.5672, lng: 77.2100 }, socketId: null },
  { id: 'hospital2', name: 'Max Hospital', location: { lat: 28.5276, lng: 77.2197 }, socketId: null },
  // Add more hospitals as needed
];

// Function to calculate distance between two lat/lng points (in km)
function getDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

io.on('connection', (socket) => {
  console.log('conn:', socket.id);

  // role registration: either 'doctor' or 'patient'
  socket.on('register-doctor', (payload) => {
    doctors[socket.id] = {
      socketId: socket.id,
      name: payload.name || 'Doctor',
      specialties: payload.specialties || [],
      available: true
    };
    console.log('Doctor registered', doctors[socket.id]);
    // broadcast doctor list to admins or debug
  });

  socket.on('register-patient', (payload) => {
    // payload may include name, age, symptoms etc.
    socket.data.patientInfo = payload || {};
    console.log('Patient registered', socket.id, payload);
  });

  // Patient requests a doctor
  socket.on('request-doctor', (data) => {
    // data: { specialty, questionText, imageBase64? }
    const req = { socketId: socket.id, patientInfo: socket.data.patientInfo || {}, requestedSpecialty: data.specialty, meta: data };
    waitingPatients.push(req);
    console.log('Patient requested', req.requestedSpecialty, 'from', socket.id);

    // Try to match immediately
    let matched = null;
    for (const docId in doctors) {
      const doc = doctors[docId];
      if (doc.available && (data.specialty == null || doc.specialties.includes(data.specialty))) {
        matched = doc;
        break;
      }
    }

    if (matched) {
      matched.available = false; // mark busy until response
      // send incoming request to the doctor
      io.to(matched.socketId).emit('incoming-request', {
        patientSocketId: socket.id,
        patientInfo: req.patientInfo,
        questionText: data.questionText || '',
        imageBase64: data.imageBase64 || null
      });
      // notify patient that request is sent and waiting for accept
      io.to(socket.id).emit('request-sent', { status: 'pending', doctor: { name: matched.name, id: matched.socketId } });
    } else {
      // no doctor available: keep patient in queue and notify
      io.to(socket.id).emit('request-sent', { status: 'queued' });
    }
  });

  // Patient requests a call
  socket.on('request-call', (data) => {
    // data: { callType, patientInfo }
    const req = { socketId: socket.id, patientInfo: data.patientInfo || {}, callType: data.callType };
    console.log('Patient requested call', req.callType, 'from', socket.id);

    // Try to match immediately to an available doctor
    let matched = null;
    for (const docId in doctors) {
      const doc = doctors[docId];
      if (doc.available) {
        matched = doc;
        break;
      }
    }

    if (matched) {
      matched.available = false; // mark busy until response
      // send incoming call request to the doctor
      io.to(matched.socketId).emit('incoming-request', {
        patientSocketId: socket.id,
        patientInfo: req.patientInfo,
        callType: req.callType
      });
      // notify patient that call request is sent
      io.to(socket.id).emit('call-request-sent', { status: 'pending', doctor: { name: matched.name, id: matched.socketId } });
    } else {
      // no doctor available: notify patient
      io.to(socket.id).emit('call-request-sent', { status: 'no-doctor' });
    }
  });

  // Doctor accepts patient
  socket.on('accept-request', ({ patientSocketId }) => {
    console.log('Doctor', socket.id, 'accepted', patientSocketId);
    const doctor = doctors[socket.id];
    if (!doctor) return;
    doctor.available = false;
    // notify patient that doctor accepted
    io.to(patientSocketId).emit('request-accepted', { doctorSocketId: socket.id, doctorName: doctor.name });
    // notify doctor with patient info (optional)
    io.to(socket.id).emit('session-start', { patientSocketId });
  });

  // Doctor declines request
  socket.on('decline-request', ({ patientSocketId }) => {
    console.log('Doctor', socket.id, 'declined', patientSocketId);
    const doctor = doctors[socket.id];
    if (doctor) doctor.available = true;
    io.to(patientSocketId).emit('request-declined', {});
    // try to match patient to another doctor
    const patientReqIndex = waitingPatients.findIndex(p => p.socketId === patientSocketId);
    if (patientReqIndex !== -1) {
      const req = waitingPatients.splice(patientReqIndex,1)[0];
      // attempt new match
      let matched = null;
      for (const docId in doctors) {
        const doc = doctors[docId];
        if (doc.available && (req.requestedSpecialty == null || doc.specialties.includes(req.requestedSpecialty))) {
          matched = doc;
          break;
        }
      }
      if (matched) {
        matched.available = false;
        io.to(matched.socketId).emit('incoming-request', {
          patientSocketId: req.socketId,
          patientInfo: req.patientInfo,
          questionText: req.meta.questionText || '',
          imageBase64: req.meta.imageBase64 || null
        });
      } else {
        io.to(req.socketId).emit('request-sent', { status: 'queued' });
      }
    }
  });

  // ----------------------
  // WebRTC signaling (simple)
  // ----------------------
  socket.on('webrtc-offer', ({ to, sdp }) => {
    io.to(to).emit('webrtc-offer', { from: socket.id, sdp });
  });

  socket.on('webrtc-answer', ({ to, sdp }) => {
    io.to(to).emit('webrtc-answer', { from: socket.id, sdp });
  });

  socket.on('webrtc-ice', ({ to, candidate }) => {
    io.to(to).emit('webrtc-ice', { from: socket.id, candidate });
  });

  // Simple chat messages or image transfer via socket
  socket.on('message', ({ to, text }) => {
    io.to(to).emit('message', { from: socket.id, text });
  });

  socket.on('image', ({ to, base64 }) => {
    io.to(to).emit('image', { from: socket.id, base64 });
  });

  socket.on('end-session', ({ peerSocketId }) => {
    console.log('end-session from', socket.id, 'to', peerSocketId);
    // free doctor if applicable
    if (doctors[socket.id]) doctors[socket.id].available = true;
    if (doctors[peerSocketId]) doctors[peerSocketId].available = true;
    io.to(peerSocketId).emit('session-ended', {});
  });

  // Patient emergency
  socket.on('patient-emergency', (data) => {
    console.log('Patient emergency from', socket.id, data);
    const patientLocation = data.location || { lat: 28.6139, lng: 77.2090 }; // Default to Delhi

    // Find nearest hospital
    let nearestHospital = null;
    let minDistance = Infinity;
    hospitals.forEach(hospital => {
      const distance = getDistance(patientLocation.lat, patientLocation.lng, hospital.location.lat, hospital.location.lng);
      if (distance < minDistance) {
        minDistance = distance;
        nearestHospital = hospital;
      }
    });

    if (nearestHospital) {
      console.log('Nearest hospital:', nearestHospital.name, 'Distance:', minDistance);
      // Send alert to hospital if connected
      if (nearestHospital.socketId) {
        io.to(nearestHospital.socketId).emit('emergency-alert', {
          patientSocketId: socket.id,
          patientInfo: data,
          status: 'serious'
        });
      } else {
        console.log('Hospital not connected, simulating alert');
      }
      // Simulate ambulance dispatch
      setTimeout(() => {
        io.to(socket.id).emit('ambulance-dispatched', {
          hospitalName: nearestHospital.name,
          eta: Math.floor(Math.random() * 10) + 5 // Random ETA 5-15 min
        });
      }, 2000); // Simulate delay
    } else {
      io.to(socket.id).emit('emergency-failed', { message: 'No hospitals available' });
    }
  });

  socket.on('disconnect', () => {
    console.log('disconnect', socket.id);
    if (doctors[socket.id]) delete doctors[socket.id];
    // remove patient from waiting list
    const idx = waitingPatients.findIndex(p => p.socketId === socket.id);
    if (idx !== -1) waitingPatients.splice(idx,1);
    // (in production, notify counterpart etc.)
  });

  // Handle patient message sent from contact_doctor.html
  socket.on('patient-message', (data) => {
    console.log('Patient message received:', data);
    // Broadcast to all connected doctors (or implement targeted delivery)
    for (const docId in doctors) {
      io.to(docId).emit('new-patient-message', data);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Server started on', PORT));


// backend/emailService.js
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail", // ya SMTP provider
  auth: {
    user: "your-email@gmail.com",
    pass: "your-app-password", // Gmail me App Password lena hoga
  },
});

function sendCallAlert(doctorEmail, patientName) {
  const mailOptions = {
    from: "your-email@gmail.com",
    to: doctorEmail,
    subject: "📞 Incoming Video Call Request",
    html: `
      <h2>Incoming Call Alert</h2>
      <p>Patient <b>${patientName}</b> is requesting a video consultation.</p>
      <p><a href="http://127.0.0.1:5500/doctor-dashboard.html">Click here to join</a></p>
    `,
  };

  return transporter.sendMail(mailOptions);
}

module.exports = sendCallAlert;
