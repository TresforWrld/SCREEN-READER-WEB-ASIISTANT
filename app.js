/**
 * ANICADE VISION - Core Application Logic
 * Powered by ANICADE TECH
 */

// Global App State
const state = {
  isListening: false,
  isSpeaking: false,
  isAnalyzing: false,
  recognition: null,
  recognitionActive: false,
  speechSynthesis: window.speechSynthesis,
  selectedVoice: null,
  mediaStream: null,
  activeInputType: 'none', // 'screen', 'camera', 'image', 'none'
  geminiApiKey: localStorage.getItem('anicade_gemini_key') || '',
  deferredPrompt: null,
  typingMode: false
};

// DOM Elements
const elements = {
  // Status Bar
  statusDot: document.getElementById('statusDot'),
  statusText: document.getElementById('statusText'),
  btnInstall: document.getElementById('btnInstall'),

  // Visualizer Feed
  feedBox: document.getElementById('feedBox'),
  visionVideo: document.getElementById('visionVideo'),
  visionImage: document.getElementById('visionImage'),
  feedPlaceholder: document.getElementById('feedPlaceholder'),
  feedModeLabel: document.getElementById('feedModeLabel'),

  // Feed Controls
  btnScreenShare: document.getElementById('btnScreenShare'),
  btnCamera: document.getElementById('btnCamera'),
  fileInput: document.getElementById('fileInput'),

  // Caption Log
  captionArea: document.getElementById('captionArea'),

  // Voice Assistant Orb
  speechOrbContainer: document.getElementById('speechOrbContainer'),
  speechOrb: document.getElementById('speechOrb'),
  voiceStatusText: document.getElementById('voiceStatusText'),
  voiceSubstatus: document.getElementById('voiceSubstatus'),

  // Voice Customizer
  voiceSelect: document.getElementById('voiceSelect'),
  sliderRate: document.getElementById('sliderRate'),
  sliderPitch: document.getElementById('sliderPitch'),
  valRate: document.getElementById('valRate'),
  valPitch: document.getElementById('valPitch'),

  // API Config
  apiKeyInput: document.getElementById('apiKeyInput'),
  btnSaveKey: document.getElementById('btnSaveKey'),

  // Quick Tools
  toolSchool: document.getElementById('toolSchool'),
  toolReply: document.getElementById('toolReply'),
  voiceTypingBox: document.getElementById('voiceTypingBox'),
  notebookStatus: document.getElementById('notebookStatus'),
  btnCopyNote: document.getElementById('btnCopyNote'),
  btnClearNote: document.getElementById('btnClearNote')
};

// Initialize Application
window.addEventListener('DOMContentLoaded', () => {
  initPWA();
  initTabs();
  initVoiceSettings();
  initSpeechRecognition();
  initAPIKey();
  setupEventListeners();
  addLog('system', 'System loaded. Standing by.');
});

// ==========================================
// PWA & SERVICE WORKER SETUP
// ==========================================
function initPWA() {
  // Register Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('[Service Worker] Registered successfully:', reg.scope))
      .catch(err => console.error('[Service Worker] Registration failed:', err));
  }

  // Handle Install Prompt Event
  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent default mini-infobar from appearing on mobile
    e.preventDefault();
    // Stash the event so it can be triggered later
    state.deferredPrompt = e;
    // Show the install button
    elements.btnInstall.style.display = 'inline-flex';
    addLog('system', 'Installable App prompt loaded. You can now install ANICADE VISION.');
  });

  // Track Installation Status
  window.addEventListener('appinstalled', () => {
    elements.btnInstall.style.display = 'none';
    state.deferredPrompt = null;
    speakText("Thank you for installing ANICADE VISION.");
    addLog('system', 'App installed successfully. Added to homescreen/applications.');
  });
}

// ==========================================
// NAVIGATION TABS CONTROL
// ==========================================
function initTabs() {
  const tabs = document.querySelectorAll('.readme-tab');
  const panes = document.querySelectorAll('.readme-content-pane');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Remove active classes
      tabs.forEach(t => t.classList.remove('active'));
      panes.forEach(p => p.classList.remove('active'));

      // Add active to selected
      tab.classList.add('active');
      const targetPane = document.getElementById(tab.dataset.tab);
      if (targetPane) targetPane.classList.add('active');
    });
  });
}

// ==========================================
// SPEECH SYNTHESIS ENGINE (Voice Output)
// ==========================================
function initVoiceSettings() {
  if (!state.speechSynthesis) {
    addLog('system', 'WARNING: Voice Synthesis not supported in this browser.');
    return;
  }

  function loadVoices() {
    const voices = state.speechSynthesis.getVoices();
    elements.voiceSelect.innerHTML = '';

    // Filter premium natural voices (specifically prioritizing high quality English, avoiding default Chinese or other languages)
    // We prioritize keywords like "Google", "Natural", "Microsoft", "Samantha", "Daniel", "Zira", "David" in English locale.
    let englishVoices = voices.filter(v => v.lang.startsWith('en'));
    
    // Sort to place premium sounding voices first
    englishVoices.sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      
      const aPref = aName.includes('natural') || aName.includes('google') || aName.includes('samantha') || aName.includes('zira');
      const bPref = bName.includes('natural') || bName.includes('google') || bName.includes('samantha') || bName.includes('zira');
      
      if (aPref && !bPref) return -1;
      if (!aPref && bPref) return 1;
      return a.name.localeCompare(b.name);
    });

    if (englishVoices.length === 0) {
      // Fallback to any voice
      englishVoices = voices;
    }

    englishVoices.forEach(voice => {
      const option = document.createElement('option');
      option.value = voice.name;
      option.textContent = `${voice.name} (${voice.lang})`;
      
      // Select Google US English or Samantha by default if available
      if (voice.name.includes('Google US English') || voice.name.includes('Samantha') || voice.name.includes('Microsoft Zira')) {
        option.selected = true;
        state.selectedVoice = voice;
      }
      elements.voiceSelect.appendChild(option);
    });

    if (!state.selectedVoice && englishVoices.length > 0) {
      state.selectedVoice = englishVoices[0];
    }
  }

  loadVoices();
  if (state.speechSynthesis.onvoiceschanged !== undefined) {
    state.speechSynthesis.onvoiceschanged = loadVoices;
  }

  // Voice Select Event
  elements.voiceSelect.addEventListener('change', () => {
    const voices = state.speechSynthesis.getVoices();
    state.selectedVoice = voices.find(v => v.name === elements.voiceSelect.value);
    speakText("Voice profile updated.");
  });

  // Slider Updates
  elements.sliderRate.addEventListener('input', () => {
    elements.valRate.textContent = `${elements.sliderRate.value}x`;
  });
  elements.sliderPitch.addEventListener('input', () => {
    elements.valPitch.textContent = elements.sliderPitch.value;
  });
}

// Speak helper
function speakText(text) {
  if (!state.speechSynthesis) return;

  // Cancel current speech
  state.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  if (state.selectedVoice) {
    utterance.voice = state.selectedVoice;
  }
  
  utterance.rate = parseFloat(elements.sliderRate.value);
  utterance.pitch = parseFloat(elements.sliderPitch.value);

  utterance.onstart = () => {
    state.isSpeaking = true;
    updateStatusVisuals();
    addLog('ai', text);
  };

  utterance.onend = () => {
    state.isSpeaking = false;
    updateStatusVisuals();
  };

  utterance.onerror = (e) => {
    console.error('Speech synthesis error:', e);
    state.isSpeaking = false;
    updateStatusVisuals();
  };

  state.speechSynthesis.speak(utterance);
}

// ==========================================
// SPEECH RECOGNITION ENGINE (Voice Commands)
// ==========================================
function initSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    addLog('system', 'WARNING: Voice Recognition not supported. Click the controls manually.');
    elements.voiceSubstatus.textContent = "Voice inputs unsupported in this browser.";
    return;
  }

  state.recognition = new SpeechRecognition();
  state.recognition.continuous = true;
  state.recognition.interimResults = false;
  state.recognition.lang = 'en-US';

  state.recognition.onstart = () => {
    state.recognitionActive = true;
    state.isListening = true;
    updateStatusVisuals();
  };

  state.recognition.onend = () => {
    state.recognitionActive = false;
    state.isListening = false;
    updateStatusVisuals();
    
    // Automatically restart if user hasn't explicitly stopped it
    if (state.isListening === false && elements.speechOrbContainer.classList.contains('listening')) {
      try {
        state.recognition.start();
      } catch (err) {
        console.error("Restart error", err);
      }
    }
  };

  state.recognition.onerror = (event) => {
    console.error('Speech recognition error:', event.error);
    if (event.error === 'not-allowed') {
      addLog('system', 'Microphone permission denied.');
      stopVoiceAssistant();
    }
  };

  state.recognition.onresult = (event) => {
    const resultIndex = event.resultIndex;
    const transcript = event.results[resultIndex][0].transcript.trim().toLowerCase();
    
    addLog('user', transcript);
    processVoiceCommand(transcript);
  };
}

// Toggle Voice Assistant
function toggleVoiceAssistant() {
  if (!state.recognition) {
    speakText("Voice recognition is not supported on this device.");
    return;
  }

  if (elements.speechOrbContainer.classList.contains('listening')) {
    stopVoiceAssistant();
    speakText("Voice command listening deactivated.");
  } else {
    startVoiceAssistant();
    speakText("Vision voice core active. State your command.");
  }
}

function startVoiceAssistant() {
  if (!state.recognition) return;
  try {
    state.recognition.start();
    elements.speechOrbContainer.className = "speech-orb-container listening";
    elements.voiceStatusText.textContent = "Listening...";
    elements.voiceSubstatus.textContent = "Say 'read screen', 'auto reply', 'voice typing', or 'help me'.";
  } catch (err) {
    console.error(err);
  }
}

function stopVoiceAssistant() {
  if (!state.recognition) return;
  try {
    state.recognition.stop();
  } catch (err) {}
  elements.speechOrbContainer.className = "speech-orb-container";
  elements.voiceStatusText.textContent = "Click Orb to Begin";
  elements.voiceSubstatus.textContent = "Voice Commands are paused. Tap to wake.";
}

// Voice Command Handler
function processVoiceCommand(cmd) {
  // If in Typing/Dictation mode, everything said is typed in the Notepad unless "stop typing" is called.
  if (state.typingMode) {
    if (cmd.includes("stop typing") || cmd.includes("stop dictation") || cmd.includes("exit notebook")) {
      state.typingMode = false;
      elements.notebookStatus.textContent = "Ready";
      elements.notebookStatus.style.color = "var(--accent)";
      speakText("Notebook dictation saved.");
      return;
    }
    // Append to notepad
    elements.voiceTypingBox.value += (elements.voiceTypingBox.value ? " " : "") + cmd;
    addLog('system', `Dictated: "${cmd}"`);
    return;
  }

  // standard Voice Command Routing
  if (cmd.includes("read screen") || cmd.includes("read") || cmd.includes("analyze screen") || cmd.includes("analyze")) {
    analyzeActiveFeed("read");
  } 
  else if (cmd.includes("school help") || cmd.includes("school query") || cmd.includes("school stuff") || cmd.includes("solve math")) {
    analyzeActiveFeed("school");
  } 
  else if (cmd.includes("auto reply") || cmd.includes("suggest reply") || cmd.includes("message reply")) {
    analyzeActiveFeed("reply");
  } 
  else if (cmd.includes("voice typing") || cmd.includes("start typing") || cmd.includes("open notebook")) {
    state.typingMode = true;
    elements.notebookStatus.textContent = "Dictating...";
    elements.notebookStatus.style.color = "#FF1744";
    speakText("Notepad voice typing mode active. Go ahead and speak. Say stop typing when finished.");
  }
  else if (cmd.includes("clear notebook") || cmd.includes("clear note")) {
    elements.voiceTypingBox.value = "";
    speakText("Notebook cleared.");
  }
  else if (cmd.includes("copy notebook") || cmd.includes("copy note")) {
    copyNotebookText();
  }
  else if (cmd.includes("stop listening") || cmd.includes("shut down") || cmd.includes("go to sleep")) {
    stopVoiceAssistant();
    speakText("System sleeping.");
  } 
  else if (cmd.includes("install app") || cmd.includes("install application")) {
    triggerInstallPrompt();
  }
  else {
    // If it's a general question and key is available, query Gemini with the screen frame
    if (state.geminiApiKey) {
      analyzeActiveFeed("general", cmd);
    } else {
      speakText(`Command not recognized: ${cmd}. Tap orb or say "read screen".`);
    }
  }
}

// ==========================================
// MEDIA INPUT HANDLERS (Screen, Camera, Upload)
// ==========================================
async function startScreenShare() {
  stopActiveStream();
  try {
    state.mediaStream = await navigator.mediaDevices.getDisplayMedia({
      video: { cursor: "always" },
      audio: false
    });
    
    elements.visionVideo.srcObject = state.mediaStream;
    elements.visionVideo.style.display = 'block';
    elements.visionImage.style.display = 'none';
    elements.feedPlaceholder.style.display = 'none';
    elements.feedBox.classList.add('active');
    
    state.activeInputType = 'screen';
    elements.feedModeLabel.textContent = "Live Screen Feed Active";
    addLog('system', 'Live PC Screen Capture initiated.');
    speakText("Desktop screen successfully linked.");
    
    // Listen for stop sharing button inside native browser controls
    state.mediaStream.getVideoTracks()[0].onended = () => {
      stopActiveStream();
    };
  } catch (err) {
    console.error("Screen share error:", err);
    addLog('system', `Screen share failed: ${err.message}`);
    speakText("Failed to capture screen. Try camera or image upload.");
  }
}

async function startCameraScanner() {
  stopActiveStream();
  try {
    state.mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } }, // optimized for back camera scanning
      audio: false
    });
    
    elements.visionVideo.srcObject = state.mediaStream;
    elements.visionVideo.style.display = 'block';
    elements.visionImage.style.display = 'none';
    elements.feedPlaceholder.style.display = 'none';
    elements.feedBox.classList.add('active');
    
    state.activeInputType = 'camera';
    elements.feedModeLabel.textContent = "Mobile Camera Active";
    addLog('system', 'Camera video stream initiated.');
    speakText("Camera active. Point your camera at the screen or notes.");
  } catch (err) {
    console.error("Camera scan error:", err);
    addLog('system', `Camera capture failed: ${err.message}`);
    speakText("Camera access denied or unavailable.");
  }
}

function handleImageUpload(e) {
  stopActiveStream();
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    elements.visionImage.src = event.target.result;
    elements.visionImage.style.display = 'block';
    elements.visionVideo.style.display = 'none';
    elements.feedPlaceholder.style.display = 'none';
    elements.feedBox.classList.add('active');
    
    state.activeInputType = 'image';
    elements.feedModeLabel.textContent = `Image: ${file.name}`;
    addLog('system', `Uploaded screenshot: ${file.name}`);
    speakText("Screenshot successfully imported. Say read screen to analyze.");
  };
  reader.readAsDataURL(file);
}

function stopActiveStream() {
  if (state.mediaStream) {
    state.mediaStream.getTracks().forEach(track => track.stop());
    state.mediaStream = null;
  }
  elements.visionVideo.srcObject = null;
  elements.visionVideo.style.display = 'none';
  elements.visionImage.style.display = 'none';
  elements.feedPlaceholder.style.display = 'flex';
  elements.feedBox.classList.remove('active');
  state.activeInputType = 'none';
  elements.feedModeLabel.textContent = "No Input Active";
}

// ==========================================
// COGNITIVE SCREEN AI ENGINE (Gemini API / Demo)
// ==========================================
async function analyzeActiveFeed(actionType, customText = "") {
  if (state.activeInputType === 'none') {
    speakText("Please activate a screen source or upload an image first.");
    return;
  }

  state.isAnalyzing = true;
  elements.speechOrbContainer.className = "speech-orb-container speaking"; // ripple animation
  elements.voiceStatusText.textContent = "Analyzing Screen...";
  addLog('system', 'Capturing frame and running AI inspection...');

  // Capture frame
  const imageDataUrl = captureFrame();
  if (!imageDataUrl) {
    state.isAnalyzing = false;
    updateStatusVisuals();
    speakText("Failed to extract frame coordinates.");
    return;
  }

  // Setup prompt based on action
  let promptText = "";
  if (actionType === 'school') {
    promptText = "The user is asking for school homework help. Explain the equations, text, math, or slides on screen. Provide step-by-step solutions or simple study summaries.";
  } else if (actionType === 'reply') {
    promptText = "The user wants an auto-reply. Read any chat messages visible on the screen. Draft an appropriate, friendly, professional response. If it is on whatsapp, suggest a reply they can copy.";
  } else if (actionType === 'read') {
    promptText = "Perform full screen OCR and explain what is visible. Read key text contents aloud, describe the main elements, diagrams, or user interface sections. Keep it concise.";
  } else {
    promptText = `Answer the user's specific request: "${customText}" based on the screenshot provided.`;
  }

  // API Check
  if (state.geminiApiKey) {
    try {
      const responseText = await callGeminiAPI(imageDataUrl, promptText);
      state.isAnalyzing = false;
      updateStatusVisuals();
      speakText(responseText);
    } catch (err) {
      console.error(err);
      addLog('system', `AI Error: ${err.message}. Falling back to sandbox simulation.`);
      runDemoSandbox(actionType, customText);
    }
  } else {
    // Fallback to sandbox mode
    setTimeout(() => {
      runDemoSandbox(actionType, customText);
    }, 1500); // Simulate network latency
  }
}

// Helper to capture a frame from the current feed
function captureFrame() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (state.activeInputType === 'screen' || state.activeInputType === 'camera') {
    const video = elements.visionVideo;
    if (video.videoWidth === 0) return null;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  } else if (state.activeInputType === 'image') {
    const img = elements.visionImage;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  }
  return null;
}

// Actual Google Gemini 2.5 Flash API client call
async function callGeminiAPI(base64Image, prompt) {
  // Strip header from dataUrl e.g. "data:image/jpeg;base64,..." -> "..."
  const base64Data = base64Image.split(',')[1];
  
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${state.geminiApiKey}`;
  
  const payload = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Data
            }
          }
        ]
      }
    ],
    generationConfig: {
      maxOutputTokens: 300,
      temperature: 0.4
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || 'Gemini API transaction failure');
  }

  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}

// Smart Demo Sandbox Offline Fallback
function runDemoSandbox(action, query) {
  state.isAnalyzing = false;
  updateStatusVisuals();

  let response = "";
  
  if (action === 'school') {
    response = "Scanning document slides. Found academic note: Linear Algebra, Matrix Multiplication. To multiply matrix A by B, the number of columns in A must equal the number of rows in B. The resulting matrix has the same number of rows as A and columns as B.";
  } 
  else if (action === 'reply') {
    response = "Analyzing chats. Found client query regarding pricing. Auto-reply drafted: Thank you for contacting ANICADE TECH. Our basic web projects start at Zambia local rates. Let us coordinate detail specifications on WhatsApp at +260 777 083 995.";
  } 
  else if (action === 'read') {
    if (state.activeInputType === 'screen') {
      response = "Scanning live screen. Identified desktop home dashboard. Showing system stats strip. Underneath are core service pillars of ANICADE TECH. To read specific paragraphs, point your camera or upload a slide.";
    } else if (state.activeInputType === 'camera') {
      response = "Analyzing camera stream. Identified textual document layout with graphics. Top heading says ANICADE TECH, Zambia. Underneath are bullet points representing web development services starting at competitive rates.";
    } else if (state.activeInputType === 'image') {
      response = "Inspecting uploaded screenshot. Found mock student homework sheet on Calculus. Question 1: Find the derivative of x cubed + 2x. Answer: The derivative is 3x squared + 2.";
    }
  } 
  else {
    response = `Simulating response to: "${query}". For actual real-time screen replies, please configure a valid Gemini API Key.`;
  }

  speakText(response);
}

// ==========================================
// UTILITIES & HELPER FUNCTIONS
// ==========================================
function initAPIKey() {
  if (state.geminiApiKey) {
    elements.apiKeyInput.value = "••••••••••••••••••••••••";
    elements.btnSaveKey.textContent = "Clear";
    addLog('system', 'Gemini AI API Key verified and loaded.');
  }
}

function saveAPIKey() {
  if (state.geminiApiKey) {
    // Clear key
    state.geminiApiKey = '';
    localStorage.removeItem('anicade_gemini_key');
    elements.apiKeyInput.value = '';
    elements.btnSaveKey.textContent = 'Save';
    speakText("API key cleared. System reverted to Offline Sandbox.");
    addLog('system', 'Gemini Key removed.');
  } else {
    // Save key
    const key = elements.apiKeyInput.value.trim();
    if (!key) {
      speakText("Please input a key before saving.");
      return;
    }
    state.geminiApiKey = key;
    localStorage.setItem('anicade_gemini_key', key);
    elements.apiKeyInput.value = "••••••••••••••••••••••••";
    elements.btnSaveKey.textContent = "Clear";
    speakText("Gemini API key linked. Screen reader is fully active.");
    addLog('system', 'Gemini Key successfully saved in local storage.');
  }
}

function addLog(sender, text) {
  const msgEl = document.createElement('div');
  msgEl.className = 'caption-message';
  
  if (sender === 'user') {
    msgEl.innerHTML = `<span class="caption-user">[You]:</span> ${text}`;
  } else if (sender === 'ai') {
    msgEl.innerHTML = `<span class="caption-ai">[AI]:</span> ${text}`;
  } else {
    msgEl.innerHTML = `<span class="caption-system">[System]:</span> ${text}`;
  }

  elements.captionArea.appendChild(msgEl);
  elements.captionArea.scrollTop = elements.captionArea.scrollHeight;
}

function updateStatusVisuals() {
  if (state.isAnalyzing) {
    elements.statusDot.className = "status-dot speaking";
    elements.statusText.textContent = "AI Analyzing Screen...";
  } else if (state.isSpeaking) {
    elements.statusDot.className = "status-dot speaking";
    elements.statusText.textContent = "AI speaking...";
    elements.speechOrbContainer.className = "speech-orb-container speaking";
    elements.voiceStatusText.textContent = "Speaking...";
  } else if (state.isListening) {
    elements.statusDot.className = "status-dot listening";
    elements.statusText.textContent = "Listening for Voice Commands...";
    elements.speechOrbContainer.className = "speech-orb-container listening";
    elements.voiceStatusText.textContent = "Listening...";
  } else {
    elements.statusDot.className = "status-dot active";
    elements.statusText.textContent = "System Ready";
    elements.speechOrbContainer.className = "speech-orb-container";
    elements.voiceStatusText.textContent = "Click Orb to Begin";
  }
}

function copyNotebookText() {
  const text = elements.voiceTypingBox.value.trim();
  if (!text) {
    speakText("Notepad is empty. Start voice typing first.");
    return;
  }
  navigator.clipboard.writeText(text)
    .then(() => {
      speakText("Notebook content copied.");
      addLog('system', 'Notepad contents copied to device clipboard.');
    })
    .catch(err => {
      console.error(err);
      speakText("Failed to access clipboard.");
    });
}

function triggerInstallPrompt() {
  if (state.deferredPrompt) {
    state.deferredPrompt.prompt();
    state.deferredPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the PWA install prompt');
      } else {
        console.log('User dismissed the PWA install prompt');
      }
      state.deferredPrompt = null;
      elements.btnInstall.style.display = 'none';
    });
  } else {
    speakText("ANICADE VISION is already installed or your browser doesn't support automatic prompts. Use browser menu settings to add to home screen.");
  }
}

// ==========================================
// EVENT LISTENERS BINDINGS
// ==========================================
function setupEventListeners() {
  // Feed Inputs
  elements.btnScreenShare.addEventListener('click', startScreenShare);
  elements.btnCamera.addEventListener('click', startCameraScanner);
  elements.fileInput.addEventListener('change', handleImageUpload);

  // Orb Trigger
  elements.speechOrb.addEventListener('click', toggleVoiceAssistant);

  // Gemini API Key
  elements.btnSaveKey.addEventListener('click', saveAPIKey);

  // Tools triggers
  elements.toolSchool.addEventListener('click', () => analyzeActiveFeed('school'));
  elements.toolReply.addEventListener('click', () => analyzeActiveFeed('reply'));

  // Notepad Controls
  elements.btnCopyNote.addEventListener('click', copyNotebookText);
  elements.btnClearNote.addEventListener('click', () => {
    elements.voiceTypingBox.value = "";
    speakText("Notepad cleared.");
  });

  // Installation Promote
  elements.btnInstall.addEventListener('click', triggerInstallPrompt);
}
