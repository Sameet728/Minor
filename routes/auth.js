import express from "express";
import bcrypt from "bcryptjs";
import passport from "passport";
import User from "../models/User.js";

const router = express.Router();

// Home page
router.get("/", (req, res) => res.render("index"));

// Register page (GET)
router.get("/register", (req, res) => {
  res.render("register", { name: "", email: "", errors: [] });
});

// Register form (POST)
router.post("/register", async (req, res) => {
  const { name, email, password, password2 } = req.body;
  let errors = [];

  if (!name || !email || !password || !password2) {
    errors.push({ msg: "Please fill in all fields" });
  }
  if (password !== password2) {
    errors.push({ msg: "Passwords do not match" });
  }
  if (password.length < 6) {
    errors.push({ msg: "Password should be at least 6 characters" });
  }

  if (errors.length > 0) {
    res.render("register", { errors, name, email });
  } else {
    try {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        errors.push({ msg: "Email already registered" });
        return res.render("register", { errors, name, email });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = new User({ name, email, password: hashedPassword });
      await newUser.save();

      req.flash("success_msg", "You are now registered and can log in");
      res.redirect("/login");
    } catch (err) {
      console.error(err);
      res.render("register", { errors: [{ msg: "Something went wrong" }], name, email });
    }
  }
});


// Login form
router.get("/login", (req, res) => res.render("login"));

// Login handle
router.post("/login", (req, res, next) => {
  passport.authenticate("local", {
    successRedirect: "/dashboard",
    failureRedirect: "/login",
    failureFlash: true,
  })(req, res, next);
});

// Logout
router.get("/logout", (req, res) => {
  req.logout((err) => {
    if (err) return next(err);
    req.flash("success_msg", "You are logged out");
    res.redirect("/login");
  });
});

export default router;
