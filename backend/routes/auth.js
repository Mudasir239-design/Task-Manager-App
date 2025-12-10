
const router = require('express').Router();
const User = require('../models/user');
const bcrypt = require('bcrypt');

// REGISTER (with password hashing)
router.post('/register', async (req, res) => {
    try {
        const { email, username, password } = req.body;

        // simple validation
        if (!email || !username || !password) {
            return res.status(400).json({ message: "Please provide email, username and password" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(200).json({ message: "User Already Exists", user: existingUser });
        }

        // HASH password before saving
        const hashedPassword = bcrypt.hashSync(password, 10);

        const user = new User({
            email,
            username,
            password: hashedPassword
        });

        await user.save();

        return res.status(200).json({ message: "User Sign up Successfully", user });

    } catch (error) {
        console.error("Register error:", error);
        return res.status(500).json({ message: "Something went wrong", error: error.message });
    }
});

// SIGN IN
router.post('/signin', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Password is incorrect" });
        }

        // remove password - EXACTLY as before
        const { password: pass, ...others } = user._doc;

        // ✅ Return EXACTLY what frontend expects
        return res.status(200).json({ others });

    } catch (error) {
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
});

module.exports = router;
// [file content end]