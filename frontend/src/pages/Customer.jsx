import { useEffect, useRef, useState } from "react";
import { socket } from "../socket";
import { createPeerConnection } from "../webrtc/peer";
import { useNavigate } from "react-router-dom";

export default function Customer() {
  const [mode, setMode] = useState("AI");
  const [transcripts, setTranscripts] = useState([]);

  const peerRef = useRef(null);
  const localAudioRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const [roomId, setRoomId] = useState(null);
  const navigate = useNavigate()

  useEffect(() => {
    socket.emit("create-call", {}, ({ roomId }) => {
      setRoomId(roomId);

      socket.emit("join-room", {
        roomId,
        role: "Customer"
      });
    });
  }, []);


  useEffect(() => {
    if (!roomId) return;

    socket.on("agent-ready", () => {
      setMode("HUMAN");
      
      startHumanCall();
    });

    socket.on("webrtc-answer", async answer => {
      await peerRef.current.setRemoteDescription(answer);
    });

    socket.on("webrtc-ice-candidate", candidate => {
      peerRef.current?.addIceCandidate(candidate);
    });

    socket.on("transcript-update", data => {
      setTranscripts(prev => [...prev, data]);
    });

    return () => {
      socket.off("agent-ready");
      socket.off("webrtc-answer");
      socket.off("webrtc-ice-candidate");
      socket.off("transcript-update");
      peerRef.current?.close();
    };
  }, [roomId]);


  /* ---------------- SPEECH TO TEXT ---------------- */
  useEffect(() => {
    if (!roomId) return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = event => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          socket.emit("live-transcript", {
            roomId,
            sender: "Customer",
            text: event.results[i][0].transcript.trim()
          });
        }
      }
    };

    recognition.start();
    return () => recognition.stop();
  }, [roomId]);


  useEffect(() => {
    socket.on("call-ended", () => {
      if (peerRef.current) {
        peerRef.current.close();
        peerRef.current = null;
      }
      setMode("AI");
      setTranscripts([]);
    });

    return () => socket.off("call-ended");
  }, []);


  /* ---------------- WEBRTC ---------------- */
  async function startHumanCall() {
    peerRef.current = createPeerConnection();

    peerRef.current.ontrack = e => {
      remoteAudioRef.current.srcObject = e.streams[0];
      remoteAudioRef.current.play().catch(() => { });
    };

    peerRef.current.onicecandidate = e => {
      if (e.candidate) {
        socket.emit("webrtc-ice-candidate", {
          roomId: roomId,
          candidate: e.candidate
        });
      }
    };

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    localAudioRef.current.srcObject = stream;
    stream.getTracks().forEach(track =>
      peerRef.current.addTrack(track, stream)
    );

    const offer = await peerRef.current.createOffer();
    await peerRef.current.setLocalDescription(offer);

    socket.emit("webrtc-offer", { roomId: roomId, offer });
  }

  function requestHuman() {
    if (!roomId) {
      console.warn("roomId not ready yet");
      return;
    }

    socket.emit("request-human", { roomId });
  }

  function endCall() {
    socket.emit("call-end", { roomId });
  
    if (peerRef.current) {
      peerRef.current.close();
      peerRef.current = null;
    }
  
    setMode("AI");
    setTranscripts([]); 
  }
  


  /* ---------------- UI ---------------- */
  return (
    <div style={styles.page}>
      {/* HEADER */}
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <button
            style={styles.backBtn}
            onClick={() => navigate("/")}
          >
            Back
          </button>
          <h1 style={styles.appTitle}>Voice Communication Platform</h1>
        </div>
      </header>
  
      {/* MAIN CONTENT */}
      <main style={styles.main}>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>
            Customer Call
            <span style={styles.badge(mode)}>
              {mode === "AI" ? "🤖 AI" : "👤 Human"}
            </span>
          </h2>
  
          <div style={styles.status(mode)}>
            {mode === "AI"
              ? "AI assistant is handling your request"
              : "Connected to a human agent"}
          </div>
  
          {mode === "AI" && (
            <button style={styles.primaryBtn} onClick={requestHuman}>
              Request Human Agent
            </button>
          )}
  
          <div style={styles.transcriptBox}>
            <h4>📝 Live Transcript</h4>
            {transcripts.length === 0 ? (
              <p style={{ color: "#777" }}>No speech yet</p>
            ) : (
              transcripts.map((t, i) => (
                <p key={i}>
                  <strong>{t.sender}:</strong> {t.text}
                </p>
              ))
            )}
          </div>
  
          {mode === "HUMAN" && (
            <button style={styles.dangerBtn} onClick={endCall}>
              End Call
            </button>
          )}
  
          <audio ref={localAudioRef} autoPlay muted />
          <audio ref={remoteAudioRef} autoPlay playsInline />
        </div>
      </main>
    </div>
  );
  
}

/* ---------------- STYLES ---------------- */
const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(180deg, #f8fafc, #eef2ff)"
  },

  header: {
    height: 64,
    background: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    padding: "0 24px",
    boxShadow: "0 1px 2px rgba(0,0,0,0.04)"
  },

  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: 16
  },

  backBtn: {
    border: "none",
    background: "#f3f4f6",
    padding: "8px 12px",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 14
  },

  appTitle: {
    fontSize: 18,
    fontWeight: 600
  },

  main: {
    display: "flex",
    justifyContent: "center",
    padding: "48px 16px"
  },

  card: {
    width: 520,
    background: "#ffffff",
    borderRadius: 12,
    padding: 24,
    boxShadow: "0 10px 25px rgba(0,0,0,0.08)"
  },

  cardTitle: {
    display: "flex",
    alignItems: "center",
    gap: 10
  },

  badge: mode => ({
    padding: "4px 10px",
    borderRadius: 999,
    fontSize: 12,
    background: mode === "AI" ? "#fde68a" : "#bbf7d0"
  }),

  status: mode => ({
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    background: mode === "AI" ? "#eff6ff" : "#ecfdf5"
  }),

  primaryBtn: {
    marginTop: 16,
    padding: "10px 16px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer"
  },

  dangerBtn: {
    marginTop: 16,
    padding: "10px 16px",
    background: "#dc2626",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer"
  },

  transcriptBox: {
    marginTop: 20,
    padding: 15,
    background: "#f8fafc",
    borderRadius: 8,
    maxHeight: 200,
    overflowY: "auto"
  }
};

