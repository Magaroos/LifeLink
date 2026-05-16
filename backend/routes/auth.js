const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Match = require('../models/Match');
const Notification = require('../models/Notification');
const authMiddleware = require('../middleware/authMiddleware');

// Function to generate JWT token
const generateToken = (user) => {
    return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: '1d',
    });
};

// --- Upgraded & Proactive Matching Engine ---
const runMatchingEngine = async (newUser) => {
    try {
        if (newUser.role === 'Recipient') {
            // A new recipient is registered, find eligible donors for them.
            const today = new Date();
            const ninetyDaysAgo = new Date(new Date().setDate(today.getDate() - 90));

            const eligibleDonors = await User.find({
                role: 'Donor',
                isBlocked: false,
                isAvailable: true,
                city: newUser.city,
                bloodGroup: newUser.bloodGroup,
                $or: [
                    { lastDonationDate: null },
                    { lastDonationDate: { $lte: ninetyDaysAgo } }
                ]
            });
            
            for (const donor of eligibleDonors) {
                await Match.create({
                    donorId: donor._id,
                    recipientId: newUser._id,
                    status: 'AWAITING_DONOR_APPROVAL'
                });
                await Notification.create({
                    userId: donor._id,
                    message: `A new recipient, ${newUser.name}, in your city needs your help.`
                });
            }

        } else if (newUser.role === 'Donor') {
            // A new donor is registered, find active recipients they can help.
            const today = new Date();
            const ninetyDaysAgo = new Date(new Date().setDate(today.getDate() - 90));
            const isDonorEligible = !newUser.lastDonationDate || new Date(newUser.lastDonationDate) <= ninetyDaysAgo;

            if (newUser.isAvailable && !newUser.isBlocked && isDonorEligible) {
                const activeRecipients = await User.find({
                    role: 'Recipient',
                    isBlocked: false,
                    isRequestActive: true, // IMPORTANT: Only match with active requests
                    city: newUser.city,
                    bloodGroup: newUser.bloodGroup,
                });

                for (const recipient of activeRecipients) {
                     await Match.create({
                        donorId: newUser._id,
                        recipientId: recipient._id,
                        status: 'AWAITING_DONOR_APPROVAL'
                    });
                    await Notification.create({
                        userId: newUser._id,
                        message: `A recipient, ${recipient.name}, in your city needs your help.`
                    });
                }
            }
        }
    } catch (err) {
        console.error("Matching engine error:", err);
    }
};

// @route   POST /api/auth/register
// @desc    Register a new user and run matching engine
router.post('/register', async (req, res) => {
    try {
        const { email } = req.body;
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'User with this email already exists' });
        }

        user = new User(req.body);

        // Set request status for new recipients
        if (user.role === 'Recipient') {
            user.isRequestActive = true;
        }

        await user.save();

        // Run the matching engine for the new user, regardless of role
        await runMatchingEngine(user);
        
        const token = generateToken(user);
        const userResponse = await User.findById(user._id).select('-password').lean();
        res.status(201).json({ token, user: userResponse });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/auth/login
// @desc    Login a user
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user || !(await user.matchPassword(password))) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        if (user.isBlocked) {
            return res.status(403).json({ msg: 'Your account is blocked. Please contact support.' });
        }
        
        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user);
        const userResponse = await User.findById(user._id).select('-password').lean();
        res.json({ token, user: userResponse });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/auth/me
// @desc    Get logged in user's data from token to verify session
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password').lean();
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;