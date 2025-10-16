import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import session from "express-session";
import flash from "connect-flash";
import passport from "passport";
import path from "path";
import { fileURLToPath } from "url";
import MongoStore from "connect-mongo";

// Routes
import authRoutes from "./routes/auth.js";
import interviewRoutes from "./routes/interview.js";
import dashboardRoutes from "./routes/dashboard.js";
import "./config/passport.js"; // ← Keep your custom passport strategy
import User from "./models/User.js";

dotenv.config();
const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ---------- VIEW ENGINE ----------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ---------- MIDDLEWARE ----------
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// ---------- DATABASE CONNECTION ----------
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ MongoDB Error:", err));

// ---------- SESSION STORE ----------
const store = MongoStore.create({
  mongoUrl: process.env.MONGO_URI,
  collectionName: "sessions",
  crypto: { secret: process.env.SESSION_SECRET },
  touchAfter: 24 * 3600, // update session once in 24h
});

store.on("error", (error) => {
  console.error("❌ Mongo SESSION STORE Error:", error);
});

const sessionOptions = {
  store,
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  },
};

app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());

// ---------- GLOBAL FLASH + CURRENT USER ----------
app.use((req, res, next) => {
  res.locals.success_msg = req.flash("success_msg");
  res.locals.error_msg = req.flash("error_msg");
  res.locals.error = req.flash("error");
  res.locals.currentUser = req.user || null;
  next();
});

// ---------- ROUTES ----------
app.use("/", authRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/interview", interviewRoutes);

// ---------- DEBUG USER ROUTE ----------
app.get("/user", (req, res) => {
  console.log("🔹 Current user:", req.user);
  res.json(req.user || { message: "No user logged in" });
});

// ---------- SERVER START ----------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
