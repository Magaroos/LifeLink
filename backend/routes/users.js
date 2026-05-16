const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

// Middleware to check if the user is an admin
const adminMiddleware = (req, res, next) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ msg: 'Access denied. Admins only.' });
    }
    next();
};

// @route   GET /api/users
// @desc    Get all users (for admin)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/users/:id/toggle-block
// @desc    Block or unblock a user (for admin)
router.put('/:id/toggle-block', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        user.isBlocked = !user.isBlocked;
        await user.save();
        res.json({ msg: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully.` });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/users/availability
// @desc    Update donor's availability status
router.put('/availability', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'Donor') {
            return res.status(403).json({ msg: 'Only donors can update availability.' });
        }
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        user.isAvailable = req.body.isAvailable;
        await user.save();
        const userResponse = await User.findById(req.user.id).select('-password').lean();
        res.json(userResponse);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/users/request-status
// @desc    Update recipient's blood request status
router.put('/request-status', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'Recipient') {
            return res.status(403).json({ msg: 'Only recipients can update their request status.' });
        }
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        
        user.isRequestActive = req.body.isRequestActive;
        await user.save();
        
        const userResponse = await User.findById(req.user.id).select('-password').lean();
        res.json(userResponse);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;