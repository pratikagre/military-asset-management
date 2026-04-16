const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { JWT_SECRET } = require('../middleware/auth');

router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username, password });
        if (!user) {
            return res.status(400).json({ error: 'Invalid username or password' });
        }

        const token = jwt.sign(
            { id: user._id, username: user.username, role: user.role, base: user.base },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({ token, user: { username: user.username, role: user.role, base: user.base } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/seed', async (req, res) => {
    try {
        const count = await User.countDocuments();
        if (count > 0) return res.json({ message: 'Users already seeded' });

        const users = [
            { username: 'admin', password: 'password', role: 'Admin', base: 'All' },
            { username: 'commander_alpha', password: 'password', role: 'Base Commander', base: 'Base Alpha' },
            { username: 'logistics_alpha', password: 'password', role: 'Logistics Officer', base: 'Base Alpha' },
            { username: 'commander_beta', password: 'password', role: 'Base Commander', base: 'Base Beta' }
        ];

        await User.insertMany(users);
        res.json({ message: 'Seed users created successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
