import express from "express";
import Interview from "../models/Interview.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

const router = express.Router();

// Initialize Gemini API
const genAI = new GoogleGenerativeAI("AIzaSyBF2wMokYFjp5JgDy3gbVigFfTr6S6RC-U");


router.get("/start/:id", async (req, res) => {
  // Fetch interview details from DB (mock example below)
  const interviewData = {
    title: "SDE",
    type: "Technical",
    skills: ["Data Structures", "Algorithms", "System Design"],
    duration: 20,
    questions: [
      { question: "Describe a time you had to optimize a slow algorithm." },
      { question: "Design a rate limiter for an API." },
      { question: "Given an array, find the largest continuous sum." },
    ],
  };

  res.render("startInterview", {
    interview: interviewData,
    vapiKey: process.env.VAPI_API_KEY,
    assistantId: process.env.ASSISTANT_ID,
  });
});



// View Review
router.get("/review/:id", async (req, res) => {
  const interview = await Interview.findById(req.params.id);
  if (!interview) return res.status(404).send("Interview not found");
  res.render("review", { interview });
});

// Create Interview form
router.get("/create", (req, res) => {
  if (!req.user) return res.redirect("/login");
  res.render("createInterview", { user: req.user, errors: [] });
});

// Handle form submission
router.post("/create", async (req, res) => {
  let { title, type, skills, experienceLevel, duration } = req.body;
  title="SDE";
  type="Technical";
    skills="Data Structures, Algorithms, System Design";
  experienceLevel="Mid";
  duration=20;

  try {
    const prompt = `
    Generate 5 interview questions for a ${type} interview.
    Candidate experience level: ${experienceLevel}.
    Required skills: ${skills}.
    Provide only questions and short ideal answers in JSON like:
    [{"question": "...", "answer": "..."}]
    `;

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    

    const jsonText = result.response.text().replace(/```json|```/g, "").trim();
    
    const questions = JSON.parse(jsonText);
console.log(questions);
let user=req.user;
console.log(user);
    const interview = new Interview({
      userId: req.user._id,
      title,
      type,
      skills: skills.split(",").map((s) => s.trim()),
      experienceLevel,
      duration,
      questions,
    });

    await interview.save();
    res.redirect("/dashboard");
  } catch (err) {
    console.error(err);
    res.render("createInterview", {
      user: req.user,
      errors: [{ msg: "Failed to generate or save interview. Try again." }],
    });
  }
});








// Middleware to check if user is authenticated
const ensureAuth = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/auth/login');
};


// Interview history
router.get('/history', ensureAuth, async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id })
      .sort({ date: -1 });

    res.send(
       req.user,
      interviews
    );
  } catch (error) {
    console.error('History error:', error);
    res.status(500).render('error', { 
      message: 'Failed to load history',
      error: error.message 
    });
  }
});







export default router;
