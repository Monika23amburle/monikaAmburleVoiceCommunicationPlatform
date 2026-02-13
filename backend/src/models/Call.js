import mongoose from "mongoose";

const CallSchema = new mongoose.Schema({
  roomId: { type: String, required: true },
  transcript: [
    {
      sender: String,
      text: String,
      timestamp: Date
    }
  ],
  startedAt: Date,
  endedAt: Date
});

export default mongoose.model("Call", CallSchema);

