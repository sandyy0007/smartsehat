from flask import Flask, request, render_template, jsonify
import os
from web3 import Web3
import hashlib

app = Flask(__name__)

# Blockchain config (Ethereum testnet, e.g., Sepolia)
INFURA_URL = os.environ.get("INFURA_URL", "https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID")
CONTRACT_ADDRESS = os.environ.get("CONTRACT_ADDRESS", "0xYourContractAddress")
PRIVATE_KEY = os.environ.get("PRIVATE_KEY", "your_private_key")

w3 = Web3(Web3.HTTPProvider(INFURA_URL))
if not w3.is_connected():
    print("Blockchain not connected, running in demo mode without blockchain.")
    w3 = None

# Load contract ABI (simplified)
contract_abi = [
    {"inputs": [{"internalType": "bytes32", "name": "dataHash", "type": "bytes32"}, {"internalType": "uint256", "name": "expiry", "type": "uint256"}], "name": "grant", "outputs": [], "stateMutability": "nonpayable", "type": "function"},
    {"inputs": [{"internalType": "bytes32", "name": "dataHash", "type": "bytes32"}], "name": "revoke", "outputs": [], "stateMutability": "nonpayable", "type": "function"},
    {"inputs": [{"internalType": "bytes32", "name": "dataHash", "type": "bytes32"}], "name": "verify", "outputs": [{"internalType": "bool", "name": "", "type": "bool"}, {"internalType": "uint256", "name": "", "type": "uint256"}], "stateMutability": "view", "type": "function"}
]
contract = w3.eth.contract(address=CONTRACT_ADDRESS, abi=contract_abi) if w3 else None

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/grant_consent", methods=["POST"])
def grant_consent():
    data = request.get_json()
    data_hash = hashlib.sha256(data['data'].encode()).hexdigest()
    expiry = data['expiry']  # timestamp
    if w3 is None:
        return jsonify({"message": f"Demo mode: Consent granted for data hash {data_hash} with expiry {expiry}"})
    account = w3.eth.account.from_key(PRIVATE_KEY)
    tx = contract.functions.grant(data_hash, expiry).build_transaction({
        'from': account.address,
        'nonce': w3.eth.get_transaction_count(account.address),
        'gas': 200000,
        'gasPrice': w3.to_wei('20', 'gwei')
    })
    signed_tx = w3.eth.account.sign_transaction(tx, PRIVATE_KEY)
    tx_hash = w3.eth.send_raw_transaction(signed_tx.rawTransaction)
    return jsonify({"tx_hash": tx_hash.hex()})

@app.route("/revoke_consent", methods=["POST"])
def revoke_consent():
    data = request.get_json()
    data_hash = hashlib.sha256(data['data'].encode()).hexdigest()
    if w3 is None:
        return jsonify({"message": f"Demo mode: Consent revoked for data hash {data_hash}"})
    account = w3.eth.account.from_key(PRIVATE_KEY)
    tx = contract.functions.revoke(data_hash).build_transaction({
        'from': account.address,
        'nonce': w3.eth.get_transaction_count(account.address),
        'gas': 200000,
        'gasPrice': w3.to_wei('20', 'gwei')
    })
    signed_tx = w3.eth.account.sign_transaction(tx, PRIVATE_KEY)
    tx_hash = w3.eth.send_raw_transaction(signed_tx.rawTransaction)
    return jsonify({"tx_hash": tx_hash.hex()})

@app.route("/verify_consent", methods=["GET"])
def verify_consent():
    data_hash = request.args.get('data_hash')
    if w3 is None:
        return jsonify({"active": True, "expiry": 0, "message": "Demo mode: Consent verified"})
    active, expiry = contract.functions.verify(data_hash).call()
    return jsonify({"active": active, "expiry": expiry})

if __name__ == "__main__":
    # port वो choose करो जो काम करता हो (जैसे 6060)
    app.run(host="127.0.0.1", port=6060, debug=True)
