import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import reportRoutes from "./routes/report.js";
import adminRoutes from "./routes/admin.js";
import reviewRoutes from "./routes/review.js";

dotenv.config();
const app = express();
connectDB();

app.use(cors());
app.use(express.json());

app.use("/api/review", reviewRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/uploads", express.static("uploads")); // Express serves file from uploads local directory 

app.get("/", (req, res) => {
  res.send("API running successfully ,will keep designing best project for you guys , here Chris writing");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));