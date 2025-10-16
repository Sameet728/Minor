import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  title: String,
  type: String, // e.g. Technical / HR / Aptitude
  skills: [String],
  experienceLevel: String, // e.g. Fresher, 1-2 yrs, 3+ yrs
  duration: Number, // in minutes
  questions: [
    {
      question: String,
      answer: String,
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Interview", interviewSchema);
