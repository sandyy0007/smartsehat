# TODO: Implement Messaging System for Contact Doctor

## Tasks
- [ ] Add database setup in app.py (SQLite with SQLAlchemy)
- [ ] Create Message model (id, patient_name, subject, message, status, timestamp, doctor_response)
- [ ] Add route /send_message (POST) to save message
- [ ] Add route /get_messages (GET) for doctor to fetch all messages
- [ ] Add route /update_status (POST) to update message status and response
- [ ] Add route /get_user_messages (GET) for patient to fetch their messages
- [ ] Update contact_doctor.html: Add patient_name field, form action to /send_message
- [ ] Update patient_queries.html: Remove static content, add dynamic fetch and display with approve/reject/complete buttons
- [ ] Update dashboard_patient.html: Add dynamic fetch and display of user's messages with status
- [ ] Update script_contact_doctor.js: Handle form submission
- [ ] Update script_patient_queries.js: Fetch messages, handle status updates
- [ ] Update script_dashboard_patient.js: Fetch and display user messages
- [ ] Test the functionality
