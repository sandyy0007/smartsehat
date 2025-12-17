# Medical Consent Layer

This project is a **Blockchain-based Consent & Audit Layer for Doctor–Patient Data Sharing**. It does NOT provide medical advice, diagnosis, medicine suggestions, or any healthcare services.

## Purpose
- Patients control access to their medical data: who can see it, when, and what.
- Blockchain stores consent hashes, timestamps, revoke events, and audit logs.
- Medical data remains off-chain with the patient.

## Features
- Grant consent for data sharing.
- Revoke consent.
- Verify consent status.

## No Medical Advice
This project does NOT give medical advice. It only handles consent and audit for data sharing.

## Installation
1. Install dependencies: `pip install -r requirements.txt`
2. Set environment variables: INFURA_URL, CONTRACT_ADDRESS, PRIVATE_KEY
3. Deploy the smart contract in `contracts/MedicalConsent.sol`
4. Run: `python app.py`

## Usage
- POST /grant_consent: Grant consent with data hash and expiry.
- POST /revoke_consent: Revoke consent.
- GET /verify_consent: Check consent status.
