# 🌌 ANICADE VISION — Advanced Screen Reader & Voice Assistant

<div align="center">
  
  <!-- Interactive Animated Logo & Header (Embedded SVG) -->
  <svg width="450" height="180" viewBox="0 0 450 180" fill="none" xmlns="http://www.w3.org/2000/svg">
    <style>
      .orb {
        fill: url(#orb-grad);
        filter: url(#glow);
        animation: pulse 2.5s infinite alternate ease-in-out;
      }
      .ring-outer {
        stroke: #C6A85C;
        stroke-dasharray: 450;
        stroke-dashoffset: 450;
        animation: draw-ring 4s forwards cubic-bezier(0.4, 0, 0.2, 1), spin-ring 15s infinite linear;
        transform-origin: 225px 90px;
      }
      .ring-inner {
        stroke: #00BFFF;
        stroke-dasharray: 300;
        stroke-dashoffset: 300;
        animation: draw-ring 3s 1s forwards cubic-bezier(0.4, 0, 0.2, 1), spin-ring-rev 10s infinite linear;
        transform-origin: 225px 90px;
      }
      .text-title {
        font-family: 'Orbitron', 'Rajdhani', sans-serif;
        font-weight: 900;
        fill: #C6A85C;
        font-size: 26px;
        letter-spacing: 4px;
        text-anchor: middle;
      }
      .text-subtitle {
        font-family: 'Rajdhani', sans-serif;
        font-weight: 500;
        fill: #94A3B8;
        font-size: 13px;
        letter-spacing: 2px;
        text-anchor: middle;
      }
      @keyframes pulse {
        0% { r: 35px; opacity: 0.7; }
        100% { r: 42px; opacity: 0.95; }
      }
      @keyframes draw-ring {
        to { stroke-dashoffset: 0; }
      }
      @keyframes spin-ring {
        to { transform: rotate(360deg); }
      }
      @keyframes spin-ring-rev {
        to { transform: rotate(-360deg); }
      }
    </style>

    <defs>
      <!-- Glow filter -->
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <!-- Orb Gradient -->
      <radialGradient id="orb-grad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#00BFFF" />
        <stop offset="70%" stop-color="#005B9A" stop-opacity="0.6" />
        <stop offset="100%" stop-color="#0B1C2D" stop-opacity="0" />
      </radialGradient>
    </defs>

    <!-- Outer Decorative Spinning Ring -->
    <circle class="ring-outer" cx="225" cy="90" r="70" stroke-width="1.5" stroke-linecap="round" />
    <!-- Inner Decorative Reverse-Spinning Ring -->
    <circle class="ring-inner" cx="225" cy="90" r="54" stroke-width="1" stroke-dasharray="20 10" />
    
    <!-- Central Pulsing Speech Orb -->
    <circle class="orb" cx="225" cy="90" r="38" />

    <!-- Brand Texts -->
    <text class="text-title" x="225" y="145">ANICADE VISION</text>
    <text class="text-subtitle" x="225" y="165">SCREEN REPLAY & SPEECH INTELLIGENCE</text>
  </svg>

  <p>
    <img src="https://img.shields.io/badge/Platform-Desktop%20%7C%20Mobile-00BFFF?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Platform Support">
    <img src="https://img.shields.io/badge/Technology-PWA%20%7C%20HTML5-C6A85C?style=for-the-badge&logo=javascript&logoColor=white" alt="Technology stack">
    <img src="https://img.shields.io/badge/AI-Gemini%202.5%20Flash-0EB383?style=for-the-badge&logo=google-gemini&logoColor=white" alt="AI Engine">
  </p>
</div>

---

## 🌌 Overview

**ANICADE VISION** is a state-of-the-art screen reader and AI companion designed to provide seamless visual assistance across desktop and mobile browsers. Replicating the premium branding of **ANICADE TECH** (Zambia), the application translates graphical inputs (like homework slides, chat messages, or interfaces) into speech using advanced non-Chinese English voices, controlled entirely via interactive voice commands.

---

## ⚡ Main Capabilities

1. **Multi-Input Visualizer Feed**
   - **Share Desktop Screen**: Cast any window or browser tab directly to the AI reader.
   - **Camera Scanner**: Point your mobile rear camera at sheets of papers, documents, or monitor screens.
   - **Screenshot Upload**: Simply upload snapshots from mobile storage for precise OCR.
2. **Advanced Natural Voice Engine**
   - Eliminates generic default Chinese synthesized speech.
   - Filters and prioritizes Google US English, Samantha, Microsoft Zira, and local premium English accents.
   - Speed rate adjustment (0.5x to 2.0x) and pitch configurations.
3. **Smart Voice Command recognition**
   - Activate voice detection simply by tapping the glowing orbital controller or calling action hooks.
   - Continuous listener mode ensures swift, hands-free operation.
4. **PWA Installation Support**
   - Custom in-app promotional prompt triggers on compatible systems.
   - Cached assets allow instant loading, minimal offline dependencies, and native-feeling operations.
5. **Google Gemini Integration & Local Sandbox Fallback**
   - Input your Gemini API key (cached securely inside your browser's local store) to execute multi-modal queries.
   - Sandbox Offline simulation triggers automatically if no key is supplied, showing live mock capabilities (Homework calculation helper, auto-replies, text summaries) without throwing application-breaking errors.

---

## 🗣️ Active Voice Command Reference

Simply speak any of the following command keywords to let the assistant execute the task:

| Voice Command | Action Executed | Context Area |
| :--- | :--- | :--- |
| **"read screen"** or **"read"** | Capture active frame, extract coordinates, read text aloud. | General OCR |
| **"school help"** or **"school query"** | Process homework problem slide on screen and explain step-by-step. | Academics |
| **"auto reply"** or **"suggest reply"** | Read open message threads and draft copying-friendly answers. | Social / Chat |
| **"voice typing"** or **"start typing"** | Enter Dictation notebook. Voice is typed continuously into the text field. | Writing Pad |
| **"stop typing"** or **"exit notebook"** | Save dictation notes and return to general command routing. | Writing Pad |
| **"clear note"** / **"copy note"** | Clear notebook field or copy content to operating system clipboard. | Notebook |
| **"install app"** | Trigger local Progressive Web App installation prompt. | Configuration |
| **"stop listening"** | Pause microphone speech recognition. | State Control |

---

## 🛠️ Tech Architecture Flow

```mermaid
sequenceFlow
    participant User as User Voice/Click
    participant SR as SpeechRecognition (Web Speech API)
    participant Feed as Visual Feed (Canvas Capture)
    participant Gemini as Gemini AI API (Client-side Fetch)
    participant SS as SpeechSynthesis (Natural Premium Voice)

    User->>SR: Speaks "read screen" or clicks Orb
    SR->>Feed: Triggers Canvas Frame snapshot (base64 JPEG)
    Feed->>Gemini: Sends frame snapshot + prompt parameters
    Note over Gemini: Analyzes math, text, chats, layouts
    Gemini->>SS: Returns generated markdown answers
    SS->>User: Speaks answer aloud in natural English voice
```

---

## 🚀 Simple Quick-Start Instructions

### Step 1: Clone or Copy files
Ensure the following files are stored in the same folder directory:
- `index.html` (Layout interface)
- `styles.css` (Glassmorphism design tokens)
- `app.js` (Media & Voice Engine script)
- `manifest.json` (PWA metadata)
- `sw.js` (Offline cache registry)

### Step 2: Launch Dev Server
Progressive Web App media captures (`getDisplayMedia` & `getUserMedia`) require a secure context (**HTTPS** or **localhost**). You can run a simple server:
```powershell
# Using Python
python -m http.server 8000

# Using Node.js
npx live-server
```
Navigate to `http://localhost:8000` or `http://127.0.0.1:8000` in Google Chrome, Microsoft Edge, or Apple Safari.

### Step 3: PWA Installation
1. Once launched, look at the top header.
2. If your browser is compatible, a golden **Install App** button will animate into view.
3. Tap it to add **ANICADE VISION** directly as a native system program.
