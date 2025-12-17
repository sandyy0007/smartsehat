const socket = io();

// simple helper for base64 image preview
function readFileAsBase64(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(reader.result.split(',')[1]); // base64 without prefix
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
}

// WebRTC helper: returns RTCPeerConnection and handles ICE/remote tracks
function createPeer(onTrack, onIceCandidate) {
  const pc = new RTCPeerConnection({
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
  });
  pc.ontrack = (ev) => onTrack(ev.streams[0]);
  pc.onicecandidate = (ev) => {
    if (ev.candidate) onIceCandidate(ev.candidate);
  };
  return pc;
}
