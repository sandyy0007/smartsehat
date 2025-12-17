// Load symptoms into dropdown from CSV
async function loadSymptoms() {
  const response = await fetch("symptoms_medicines.csv");
  const data = await response.text();
  const rows = data.split("\n").slice(1); // skip header

  const dropdown = document.getElementById("symptomDropdown");
  dropdown.innerHTML = `<option value="">-- Select Symptom --</option>`; // default

  rows.forEach(row => {
    const cols = row.split(",");
    if (cols.length >= 2) {
      const symptom = cols[0].trim();
      if (symptom) {
        const option = document.createElement("option");
        option.value = symptom;
        option.textContent = symptom;
        dropdown.appendChild(option);
      }
    }
  });
}

// Suggest medicine based on CSV
// Helper: Find closest match symptom
function findClosestSymptom(input, symptoms) {
  input = input.toLowerCase();
  let closest = "";
  let minDistance = Infinity;

  function levenshtein(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) =>
      Array(b.length + 1).fill(0)
    );
    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;

    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        if (a[i - 1] === b[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
      }
    }
    return dp[a.length][b.length];
  }

  symptoms.forEach(symptom => {
    const distance = levenshtein(input, symptom.toLowerCase());
    if (distance < minDistance) {
      minDistance = distance;
      closest = symptom;
    }
  });

  // if typo is small enough, return corrected
  return minDistance <= 3 ? closest : null;
}

async function getSuggestion() {
  const input = document.getElementById("symptomInputMed").value.trim().toLowerCase();
  const dropdown = document.getElementById("symptomDropdown").value.trim().toLowerCase();
  let selectedSymptom = input || dropdown;

  if (!selectedSymptom) {
    showResult("⚠️ Please enter or select a symptom.");
    return;
  }

  const response = await fetch("symptoms_medicines.csv");
  const data = await response.text();
  const rows = data.split("\n").slice(1);

  let found = null;
  let symptomsList = [];

  rows.forEach(row => {
    const cols = row.split(",");
    if (cols.length >= 2) {
      const symptom = cols[0].trim();
      const medicine = cols[1].trim();
      symptomsList.push(symptom);

      if (symptom.toLowerCase() === selectedSymptom) {
        found = `💊 Suggested Medicine for <b>${symptom}</b>: <b>${medicine}</b>`;
      }
    }
  });

  // If not found, try autocorrect
  if (!found) {
    const closest = findClosestSymptom(selectedSymptom, symptomsList);
    if (closest) {
      const correctedRow = rows.find(r => r.toLowerCase().startsWith(closest.toLowerCase()));
      if (correctedRow) {
        const cols = correctedRow.split(",");
        found = `🤔 Did you mean <b>${cols[0]}</b>?<br> 💊 Suggested Medicine: <b>${cols[1]}</b>`;
      }
    }
  }

  if (!found) {
    found = "⚠️ No suggestion found. Please check spelling.";
  }

  showResult(found);
}

function showResult(message) {
  const resultBox = document.getElementById("resultBox");
  resultBox.innerHTML = message;
  resultBox.style.opacity = 0;
  resultBox.style.display = "block";
  setTimeout(() => {
    resultBox.style.transition = "opacity 0.5s ease-in-out";
    resultBox.style.opacity = 1;
  }, 50);
}

function clearResult() {
  document.getElementById("symptomInputMed").value = "";
  document.getElementById("symptomDropdown").value = "";
  const resultBox = document.getElementById("resultBox");
  resultBox.style.opacity = 0;
  setTimeout(() => {
    resultBox.innerHTML = "";
    resultBox.style.display = "none";
  }, 300);
}

function checkSymptoms() {
  const symptoms = document.getElementById("symptomInput").value.trim();
  const resultsDiv = document.getElementById("results");
  const resultsText = document.getElementById("resultsText");

  if (symptoms) {
    resultsText.innerText = "Based on your symptoms, please consult a doctor for proper advice.";
    resultsDiv.style.display = "block";
    resultsDiv.style.opacity = 0;
    setTimeout(() => {
      resultsDiv.style.transition = "opacity 0.6s ease-in-out";
      resultsDiv.style.opacity = 1;
    }, 50);
  } else {
    resultsText.innerText = "⚠️ Please describe your symptoms.";
    resultsDiv.style.display = "block";
    resultsDiv.style.opacity = 0;
    setTimeout(() => {
      resultsDiv.style.transition = "opacity 0.6s ease-in-out";
      resultsDiv.style.opacity = 1;
    }, 50);
  }
}

// Load symptoms on page load
window.onload = loadSymptoms;


// Voice-to-text
function startRecognition() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert("Sorry, your browser doesn't support Speech Recognition.");
        return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = 'en-US'; // change to 'hi-IN' for Hindi
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.start();

    document.getElementById("output").textContent = "🎤 Listening...";

    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript;
        document.getElementById("output").textContent = "You said: " + transcript;
    };

    recognition.onerror = function(event) {
        document.getElementById("output").textContent = "❌ Error: " + event.error;
    };

    recognition.onend = function() {
        console.log("Speech recognition ended.");
    };
}

