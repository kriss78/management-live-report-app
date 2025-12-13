import express from "express";
import auth from "../middleware/auth.js";      // Basic authentication (is the user logged in?)
import {allowRoles} from "../middleware/roles.js";
import User from "../models/User.js";         // User model

const router = express.Router();

// Route allowing -manager- to see the list of users then assign roles 
router.get("/users", auth, allowRoles('manager'), async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});

/* ---------------------------------
   ROUTE: UPDATE USER ROLE
   PUT /api/admin/users/:userId/role
--------------------------------- */
router.put("/users/:userId/role", auth, allowRoles('manager'), async (req, res) => {
    try {
        const { userId } = req.params;
        const { newRole } = req.body;

        // 1. Input Validation: Check if the new role is one of the allowed roles
        const allowedRoles = ["user", "reviewer", "manager","viewer"];
        if (!allowedRoles.includes(newRole)) {
            return res.status(400).json({ msg: "Invalid role specified." });
        }

        // 2. Security Check: Prevent a manager from changing their own role (optional, but wise)
        if (req.user.id === userId) {
             return res.status(400).json({ msg: "Managers cannot change their own role." });
        }

        // 3. Find and Update the User
        const user = await User.findByIdAndUpdate(
            userId,
            { role: newRole },
            { new: true, runValidators: true } // Return the updated document and run Mongoose validation
        ).select("-password"); // Exclude the password hash from the response

        if (!user) {
            return res.status(404).json({ msg: "User not found." });
        }

        res.json({ 
            msg: `Role updated for ${user.username}`, 
            user: { id: user.id, username: user.username, role: user.role }
        });

    } catch (err) {
        // Catch MongoDB errors, etc.
        res.status(500).json({ msg: "Server error during role update." });
    }
});

export default router;