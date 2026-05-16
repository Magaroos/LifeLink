const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['Admin', 'Donor', 'Recipient'], required: true },
    city: { type: String, required: true },
    phone: { type: String, required: true },
    age: { type: Number, required: true },
    sex: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    bloodGroup: { type: String, required: true },
    lastLogin: { type: Date, default: Date.now },
    isBlocked: { type: Boolean, default: false },
    lastDonationDate: { type: Date, default: null },
    isAvailable: { type: Boolean, default: true },
    hospitalName: { type: String },
    hospitalAddress: { type: String },
    isRequestActive: { type: Boolean }, // For recipients
}, { timestamps: true });

// This function runs automatically BEFORE a user is saved to the database.
// It securely hashes the password so you never store plain text passwords.
UserSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Helper method to check password during login
UserSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);