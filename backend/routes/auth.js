import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import auth from "../middleware/auth.js"; // if not,auth will remain indefine when i hit /me

const router = express.Router();

// ----- REGISTER -----
router.post("/register", async (req, res) => {
  try {
    const { username, email, password, department } = req.body;

    // check user already exists
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: "Email already in use" });

    // hash password
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    // save new user
    const newUser = await User.create({ username, email, password: hashed, role:"user", department });
    res.status(201).json({ msg: "User registered", user: newUser.username });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// ----- LOGIN -----
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ msg: "Invalid credentials" });

    // token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      // "secret-key",(changing for security)
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );
    res.json({
      msg: "Login success",
      token,
      user: { id: user._id, username: user.username, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});
// ----- FORGOTPASSWORD -----
router.post("/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "No account with that email found." });
                const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "15m" });
                const resetLink = `http://localhost:5173/reset-password/${token}`;

                // sendMail function or nodemailer transport logic
                await sendPasswordResetEmail(user.email, resetLink);

                res.json({ message: "Reset link sent successfully" });
      } catch (err) {
        res.status(500).json({ msg: err.message });
      }
    
    });

/* ---------------------------------
   ROUTE: GET AUTHENTICATED USER (The /me Route)
   GET /api/auth/me
--------------------------------- */
router.get("/me", auth, async (req, res) => {
    try {
        // 'auth' middleware has already verified the token and set req.user = { id, role }
        
        // Find the user by ID from the token payload, and exclude the password hash
        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            // Token is valid but user was perhaps deleted in the database (safeguard)
            return res.status(404).json({ msg: "User not found." });
        }

        // Return a clean user object with the necessary fields
        res.json({
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            department: user.department
        });

    } catch (err) {
        // If the token is invalid, the 'auth' middleware catches it. 
        // This is for unexpected server errors.
        res.status(500).json({ msg: "Server error while fetching user details." });
    }
});

export default router;
