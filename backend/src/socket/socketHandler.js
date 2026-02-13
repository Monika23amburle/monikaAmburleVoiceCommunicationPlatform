import { Server } from "socket.io";
import Call from "../models/Call.js";
import crypto from "crypto";

const calls = {};
let availableAgentSocket = null;

export function initSocket(server) {
  const io = new Server(server, {
    cors: { origin: "http://localhost:5173" }
  });

  io.on("connection", socket => {
    console.log("Connected:", socket.id);

    // -----------------------------
    // JOIN ROOM
    // -----------------------------
    socket.on("join-room", ({ roomId, role }) => {
      socket.join(roomId);
      console.log(`${role} joined room ${roomId}`);

      if (!calls[roomId]) {
        calls[roomId] = { mode: "AI", agentSocket: null };
      }

      if (role === "Agent") {
        calls[roomId].agentSocket = socket.id;
      }
    });

    // -----------------------------
    // TRANSCRIPT STREAMING
    // -----------------------------
    socket.on("live-transcript", async ({ roomId, sender, text }) => {
      const entry = {
        sender,
        text,
        timestamp: new Date()
      };
    
      // Emit in real-time
      io.to(roomId).emit("transcript-update", entry);
    
      // Save to DB
      await Call.findOneAndUpdate(
        { roomId },
        { $push: { transcript: entry } }
      );
    });
    


    // -----------------------------
    // HUMAN HANDOFF
    // -----------------------------
    socket.on("request-human", ({ roomId }) => {
      if (!roomId) {
        console.log("request-human without roomId");
        return;
      }
    
      console.log("Customer requested human for room", roomId);
      io.to(availableAgentSocket).emit("human-requested", { roomId });
    });
    

    socket.on("agent-ready", async ({ roomId }) => {
      calls[roomId].mode = "HUMAN";

      await Call.create({
        roomId,
        transcript: [],
        startedAt: new Date()
      });

      io.to(roomId).emit("agent-ready");
    });

    socket.on("call-end", async ({ roomId }) => {
      console.log("Call ended:", roomId);
    
      // Notify both participants
      io.to(roomId).emit("call-ended");
    
      try {
        await Call.findOneAndUpdate(
          { roomId },
          { endedAt: new Date() }
        );
      } catch (err) {
        console.error("Error ending call:", err);
      }
    });

    socket.on("create-call", ({ role }, callback) => {
      const roomId = crypto.randomUUID();
    
      calls[roomId] = { mode: "AI", agentSocket: null };
    
      callback({ roomId });
    });
    
    socket.on("agent-online", () => {
      availableAgentSocket = socket.id;
      console.log("Agent online:", socket.id);
    });
    


    // -----------------------------
    // WEBRTC SIGNALING (MISSING PART)
    // -----------------------------

    socket.on("webrtc-offer", ({ roomId, offer }) => {
      console.log("Forwarding WebRTC OFFER to room:", roomId);
      socket.to(roomId).emit("webrtc-offer", offer);
    });

    socket.on("webrtc-answer", ({ roomId, answer }) => {
      console.log("Forwarding WebRTC ANSWER to room:", roomId);
      socket.to(roomId).emit("webrtc-answer", answer);
    });

    socket.on("webrtc-ice-candidate", ({ roomId, candidate }) => {
      socket.to(roomId).emit("webrtc-ice-candidate", candidate);
    });

    socket.on("disconnect", async () => {
      const roomId = [...socket.rooms][1];
      if (!roomId) return;
    
      await Call.findOneAndUpdate(
        { roomId },
        { endedAt: new Date() }
      );
    });
    
  });
}
