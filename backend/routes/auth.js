const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

const router = express.Router();

// Register User
router.post("/register", async (req, res) => {
    try {

        const { username, email, password } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        // Encrypt Password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create User
        const newUser = new User({
            username,
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: "Registration Successful"
        });

    } catch (err) {
        res.status(500).json(err);
    }
});

// Login User
router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user)
            return res.status(400).json({
                message: "User not found"
            });

        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword)
            return res.status(400).json({
                message: "Wrong Password"
            });

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        const { password: _, ...userData } = user._doc;

res.json({
    token,
    user: userData
});

    } catch (err) {
        res.status(500).json(err);
    }

});
// Follow User
router.put("/follow/:id", async (req, res) => {

    try {

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.followers += 1;

        await user.save();

        res.json({
            message: "Followed Successfully",
            followers: user.followers
        });

    } catch (err) {

        res.status(500).json(err);

    }

});

module.exports = router;