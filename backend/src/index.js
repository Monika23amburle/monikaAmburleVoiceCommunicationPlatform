import http from "http";
import app from "./app.js";
import { initSocket } from "./socket/socketHandler.js";
import mongoose from "mongoose";

const server = http.createServer(app);
initSocket(server);

mongoose
  .connect("mongodb://localhost:27017/voice_calls")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("Mongo error", err));


server.listen(5000, () => {
  console.log("Server running on port 5000");
});
