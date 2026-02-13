import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

/* ---------------------------------
   GET CALL DETAILS
---------------------------------- */
app.get("/calls/:roomId", async (req, res) => {
    try {
      const call = await Call.findOne({ roomId: req.params.roomId });
  
      if (!call) {
        return res.status(404).json({ message: "Call not found" });
      }
  
      res.json(call);
    } catch (error) {
      console.error("Error fetching call:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

export default app;
