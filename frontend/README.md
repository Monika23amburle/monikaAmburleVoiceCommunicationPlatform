# Voice Communication Platform  
**AI-Assisted Customer Support with Human Handoff**

---

## Overview

This project is a **real-time voice communication platform** that allows a **customer to initially interact with an AI assistant** and seamlessly **handoff the call to a human agent** when required.

The system supports:

- Two-way real-time voice calling (Customer ↔ Agent)
- Live transcript generation and streaming
- Event-driven architecture using Socket.io
- Peer-to-peer audio using WebRTC

The application is designed to demonstrate **real-time communication concepts**, **AI-to-human escalation**, and **clean system architecture**.

---

## Key Features

- **Real-time voice call** between customer and agent (WebRTC)
- **AI → Human handoff** with call ringing & acceptance
- **Live transcript streaming** (customer speech)
- **Socket.io signaling** for call control & WebRTC exchange
- **Browser-based Speech Recognition** for transcripts
- **Local testing support** using two browsers

---

## Tech Stack

### Frontend
- React
- Vite
- React Router
- WebRTC (`RTCPeerConnection`)
- Web Speech API (`SpeechRecognition`)

### Backend
- Node.js
- Express
- Socket.io

---

## Application Flow

### 1. Role Selection
- User selects a role:
  - Customer
  - Agent
- Each role opens a dedicated UI and joins a shared call room

---

### 2. Customer → AI (Initial State)
- Customer starts in **AI mode**
- No WebRTC connection yet
- Live transcript system is ready

---

### 3. Customer Requests Human Agent
- Customer clicks **Request Human Agent**
- Agent receives an incoming call notification
- Ringtone plays on agent side

---

### 4. Agent Accepts Call
- Agent clicks **Accept Call**
- Backend switches call mode to **HUMAN**
- Customer is notified that a human agent is connected

---

### 5. WebRTC Voice Call Starts
- WebRTC peer connection is established
- Audio is streamed peer-to-peer
- Customer and agent can speak and hear each other in real time

---

### 6. Live Transcript Streaming
- Customer speech is converted to text using browser speech recognition
- Final transcripts are streamed live via Socket.io
- Transcript appears in real time on the UI

---

## Transcript Behavior (Important)

- Only **customer speech** is transcribed
- Agent speech is **not converted to text**
- This matches real-world call-center systems where customer input is the primary focus

**Note:**  
Speech recognition listens to the microphone. If agent audio reaches the customer microphone, it may also be transcribed.  
In production systems, this is handled using advanced echo cancellation and server-side speech processing.

---

## How to Run the Project Locally

### Prerequisites
- Node.js (v18+ recommended)
- npm
- Modern browser (Chrome / Edge)

---

### 1. Start Backend

```bash
cd backend
npm install
npm run dev

```

### 2. Start Frontend
```bash
cd frontend
npm install
npm run dev

```


## Testing the Application

To properly test voice calling:

1. Open **Customer** in Chrome
2. Open **Agent** in Edge (or another browser)
3. Use **headphones**
4. Allow **microphone permissions**
5. From Customer, click **Request Human Agent**
6. From Agent, click **Accept Call**

This simulates two real users on different devices.




