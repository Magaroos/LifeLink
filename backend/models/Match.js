const mongoose = require('mongoose');

const MatchSchema = new mongoose.Schema({
    donorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    recipientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    status: {
        type: String,
        enum: [
            'AWAITING_DONOR_APPROVAL',
            'AWAITING_RECIPIENT_APPROVAL',
            'AWAITING_CONFIRMATION',
            'DONATION_COMPLETED',
            'DONATION_CANCELLED',
            'DONOR_DECLINED',
            'RECIPIENT_DECLINED',
        ],
        required: true,
    },
    completedDate: {
        type: Date,
    },
}, { timestamps: true });

module.exports = mongoose.model('Match', MatchSchema);
