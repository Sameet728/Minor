import express from "express";
import Interview from "../models/Interview.js";
const router = express.Router();

// Middleware to protect routes
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next();
  req.flash("error_msg", "Please log in first");
  res.redirect("/login");
}

// Dashboard route
router.get("/", ensureAuthenticated, async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id });
    res.render("dashboard", { user: req.user, interviews });
  } catch (err) {
    console.error(err);
    res.render("dashboard", { user: req.user, interviews: [] });
  }
});

export default router;
