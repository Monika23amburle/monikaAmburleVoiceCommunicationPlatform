import { useEffect, useRef, useState } from "react";
import { socket } from "../socket";
import { createPeerConnection } from "../webrtc/peer";
import { useNavigate } from "react-router-dom";

export default function Agent() {
    const [incoming, setIncoming] = useState(false);
    const [active, setActive] = useState(false);

    const peerRef = useRef(null);
    const localAudioRef = useRef(null);
    const remoteAudioRef = useRef(null);
    const ringtoneRef = useRef(null);
    const pendingIceCandidates = useRef([]);
    const [roomId, setRoomId] = useState(null);
    const navigate = useNavigate()

    useEffect(() => {
        socket.emit("agent-online");
    }, []);


    useEffect(() => {
        // Customer requested human
        socket.on("human-requested", ({ roomId }) => {
            setRoomId(roomId);

            socket.emit("join-room", {
                roomId,
                role: "Agent"
            });

            setIncoming(true);
            ringtoneRef.current?.play();
        });


        // Receive WebRTC offer from customer
        socket.on("webrtc-offer", async offer => {
            peerRef.current = createPeerConnection();

            peerRef.current.ontrack = event => {

                remoteAudioRef.current.srcObject = event.streams[0];

                // FORCE PLAY (VERY IMPORTANT)
                remoteAudioRef.current
                    .play()
                    .catch(err => console.error("Agent audio play blocked", err));
            };


            peerRef.current.onicecandidate = event => {
                if (event.candidate) {
                    socket.emit("webrtc-ice-candidate", {
                        roomId: roomId,
                        candidate: event.candidate
                    });
                }
            };

            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            localAudioRef.current.srcObject = stream;

            stream.getTracks().forEach(track =>
                peerRef.current.addTrack(track, stream)
            );

            // IMPORTANT ORDER
            await peerRef.current.setRemoteDescription(offer);

            // Flush buffered ICE
            pendingIceCandidates.current.forEach(candidate => {
                peerRef.current.addIceCandidate(candidate);
            });
            pendingIceCandidates.current = [];

            const answer = await peerRef.current.createAnswer();
            await peerRef.current.setLocalDescription(answer);

            socket.emit("webrtc-answer", {
                roomId: roomId,
                answer
            });
        });


        // Receive ICE from customer
        socket.on("webrtc-ice-candidate", candidate => {
            if (
                peerRef.current &&
                peerRef.current.remoteDescription
            ) {
                peerRef.current.addIceCandidate(candidate);
            } else {
                // Buffer ICE until remote description is set
                pendingIceCandidates.current.push(candidate);
            }
        });



        return () => {
            socket.off("human-requested");
            socket.off("webrtc-offer");
            socket.off("webrtc-ice-candidate");
        };
    }, []);

    useEffect(() => {
        socket.on("call-ended", () => {
            if (peerRef.current) {
                peerRef.current.close();
                peerRef.current = null;
            }
            setActive(false);
        });

        return () => socket.off("call-ended");
    }, []);

    // Agent accepts call
    function acceptCall() {
        ringtoneRef.current.pause();
        ringtoneRef.current.currentTime = 0;

        setIncoming(false);
        setActive(true);

        // Tell backend agent is ready
        socket.emit("agent-ready", { roomId: roomId });
    }

    function endCall() {
        socket.emit("call-end", { roomId: roomId });

        if (peerRef.current) {
            peerRef.current.close();
            peerRef.current = null;
        }

        setActive(false);
    }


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
                    <h2 style={styles.cardTitle}>👨‍💼 Agent Dashboard</h2>

                    {!active && !incoming && (
                        <div style={styles.waiting}>
                            ⏳ Waiting for customer calls…
                        </div>
                    )}

                    {incoming && (
                        <div style={styles.alert}>
                            <span>📞 Incoming customer call</span>
                            <button style={styles.primaryBtn} onClick={acceptCall}>
                                Accept Call
                            </button>
                        </div>
                    )}

                    {active && (
                        <div style={styles.active}>
                            🟢 Call connected — microphone active
                        </div>
                    )}

                    {active && (
                        <button style={styles.dangerBtn} onClick={endCall}>
                            End Call
                        </button>
                    )}

                    <audio ref={localAudioRef} autoPlay muted />
                    <audio ref={remoteAudioRef} autoPlay playsInline />
                    <audio ref={ringtoneRef} src="/ringtone.mp3" loop />
                </div>
            </main>
        </div>
    );

}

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
        marginBottom: 16
    },

    waiting: {
        padding: 16,
        borderRadius: 8,
        background: "#f1f5f9",
        color: "#475569"
    },

    alert: {
        marginTop: 16,
        padding: 16,
        background: "#fef3c7",
        borderRadius: 8,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
    },

    active: {
        marginTop: 16,
        padding: 16,
        background: "#dcfce7",
        borderRadius: 8
    },

    primaryBtn: {
        padding: "8px 14px",
        background: "#2563eb",
        color: "#fff",
        border: "none",
        borderRadius: 6,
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
    }
};

