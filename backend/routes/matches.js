const express = require('express');
const router = express.Router();
const Match = require('../models/Match');
const User = require('../models/User');
const Notification = require('../models/Notification');
const authMiddleware = require('../middleware/authMiddleware');
const PDFDocument = require('pdfkit');
const path = require('path');

// @route   GET /api/matches/my-matches
// @desc    Get all matches for the logged-in user
router.get('/my-matches', authMiddleware, async (req, res) => {
    try {
        const query = (req.user.role === 'Donor') 
            ? { donorId: req.user.id } 
            : { recipientId: req.user.id };
        
        const matches = await Match.find(query)
            .populate('donorId', 'name bloodGroup city phone hospitalName hospitalAddress')
            .populate('recipientId', 'name bloodGroup city phone hospitalName hospitalAddress')
            .sort({ createdAt: -1 });
            
        res.json(matches);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// @route   GET /api/matches
// @desc    Get all matches (for admin)
router.get('/', authMiddleware, async (req, res) => {
    if (req.user.role !== 'Admin') return res.status(403).json({ msg: 'Admins only.' });
    try {
        const matches = await Match.find();
        res.json(matches);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// @route   PUT /api/matches/:id
// @desc    Update a match's status
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const match = await Match.findById(req.params.id).populate('donorId recipientId');
        if (!match) return res.status(404).json({ msg: 'Match not found' });
        
        const donor = match.donorId;
        const recipient = match.recipientId;

        if (donor._id.toString() !== req.user.id && recipient._id.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        const newStatus = req.body.status;
        match.status = newStatus;
        
        // Create notifications and side-effects based on status change
        switch (newStatus) {
            case 'AWAITING_RECIPIENT_APPROVAL':
                await Notification.create({ userId: recipient._id, message: `Donor ${donor.name} has accepted your request. Please respond.` });
                break;
            case 'AWAITING_CONFIRMATION':
                await Notification.create({ userId: donor._id, message: `Recipient ${recipient.name} has accepted! Contact details are now available.` });
                await Notification.create({ userId: recipient._id, message: `You have accepted ${donor.name}'s donation! Please confirm once donation is complete.` });
                break;
            case 'DONATION_COMPLETED':
                // This is the only place where the donation is finalized
                match.completedDate = new Date();
                await User.findByIdAndUpdate(donor._id, { lastDonationDate: new Date() });
                await Notification.create({ userId: donor._id, message: `Your donation to ${recipient.name} has been confirmed. Thank you!` });
                break;
            case 'DONATION_CANCELLED':
                 await Notification.create({ userId: donor._id, message: `Your match with ${recipient.name} was cancelled by the recipient.` });
                 break;
            case 'DONOR_DECLINED':
                await Notification.create({ userId: recipient._id, message: `Unfortunately, donor ${donor.name} has declined your request.` });
                break;
            case 'RECIPIENT_DECLINED':
                 await Notification.create({ userId: donor._id, message: `Recipient ${recipient.name} has declined your request.` });
                 break;
        }

        await match.save();

        const updatedMatch = await Match.findById(req.params.id)
            .populate('donorId', 'name bloodGroup city phone hospitalName hospitalAddress')
            .populate('recipientId', 'name bloodGroup city phone hospitalName hospitalAddress');

        res.json(updatedMatch);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// @route   GET /api/matches/:id/certificate
// @desc    Generate and download a donation certificate PDF
router.get('/:id/certificate', authMiddleware, async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('donorId')
      .populate('recipientId');

    if (!match) {
      return res.status(404).json({ msg: 'Match not found' });
    }

    if (req.user.id !== match.donorId._id.toString()) {
      return res.status(403).json({ msg: 'Access denied.' });
    }

    if (match.status !== 'DONATION_COMPLETED') {
      return res.status(400).json({ msg: 'Donation has not been confirmed yet.' });
    }

    const donor = match.donorId;
    const recipient = match.recipientId;

    const donationDate = match.completedDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const certificateId = `LL-BD-${match.completedDate.getFullYear()}-${match._id
      .toString()
      .slice(-6)
      .toUpperCase()}`;

    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margin: 40
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="LifeLink_Certificate_${certificateId}.pdf"`
    );

    doc.pipe(res);

    const mainColor = '#c81818';
    const textColor = '#333333';
    const lightTextColor = '#555555';

    const pageCenterX = doc.page.width / 2;
    const contentWidth = doc.page.width - 120;

    // ---------- BORDER ----------
    doc
      .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
      .lineWidth(1)
      .stroke(mainColor);

    // ---------- HEADER ----------
    doc
      .font('Helvetica-Bold')
      .fontSize(18)
      .fillColor(mainColor)
      .text('LIFELINK', { align: 'center' });

    doc.moveDown(0.3);

    // ---------- TITLE ----------
    doc
      .font('Helvetica-Bold')
      .fontSize(24)
      .fillColor(textColor)
      .text('Certificate of Appreciation', { align: 'center' });

    doc.moveDown(0.3);

    // ---------- SUBTITLE ----------
    doc
      .font('Helvetica')
      .fontSize(11)
      .fillColor(lightTextColor)
      .text('Presented with gratitude to:', { align: 'center' });

    doc.moveDown(0.8);

    // ---------- DONOR INFO (FIXED ALIGNMENT) ----------
    doc
      .font('Helvetica-Bold')
      .fontSize(12)
      .fillColor(textColor)
      .text(`Donor Name: ${donor.name}`, { align: 'center' });

    doc
      .font('Helvetica')
      .fontSize(11)
      .text(`Blood Group: ${donor.bloodGroup} | City: ${donor.city}`, {
        align: 'center'
      });

    doc.moveDown(0.8);

    // ---------- APPRECIATION STATEMENT ----------
    const statement =
      'This certificate is awarded in recognition of your voluntary contribution to saving lives through blood donation. Your act of kindness and generosity is deeply appreciated.';

    doc
      .font('Helvetica')
      .fontSize(11)
      .fillColor(lightTextColor)
      .text(statement, {
        width: contentWidth,
        align: 'center',
        lineGap: 3
      });

    doc.moveDown(0.8);

    // ---------- DONATION DETAILS ----------
    doc
      .font('Helvetica-Bold')
      .fontSize(14)
      .fillColor(textColor)
      .text('Donation Details', { align: 'center' });

    doc.moveDown(0.5);

    doc
      .font('Helvetica')
      .fontSize(11)
      .text(`Date of Donation: ${donationDate}`, { align: 'center' })
      .text('Donation Type: Whole Blood', { align: 'center' })
      .text(`Hospital / Collection Center: ${recipient.hospitalName}`, {
        align: 'center'
      })
      .text(`Certificate ID: ${certificateId}`, { align: 'center' });

    doc.moveDown(0.8);
    // ---------- SPACE BEFORE SEAL ----------
    doc.moveDown(1.5);   // creates breathing space

    // ---------- SEAL POSITION ----------
    const sealRadius = 36;
    const sealY = doc.y + sealRadius;

    // ---------- SEAL CIRCLE ----------
    doc
    .circle(pageCenterX, sealY, sealRadius)
    .lineWidth(2)
    .stroke(mainColor)
    .fill('#ffffff');   // white background for clarity

    // ---------- SEAL TEXT (DARK & CLEAR) ----------
    doc
    .font('Helvetica-Bold')
    .fontSize(8)  // dark gray / near black
    .text(
        'LIFELINK\nVERIFIED DONOR\nEST. 2024',
        pageCenterX - 50,
        sealY - 14,
        {
        width: 100,
        align: 'center',
        lineGap: 2
        }
    );
    // ---------- RESET OPACITY ----------
    doc.fillOpacity(1);


    // ---------- FOOTER (SAFE ZONE FIX) ----------
    doc
      .font('Helvetica-Oblique')
      .fontSize(10)
      .fillColor(lightTextColor)
      .text(
        '“Your donation brings hope, healing, and another chance at life.”',
        40,
        doc.page.height - 85,
        {
          width: doc.page.width - 80,
          align: 'center'
        }
      );

    doc
      .font('Helvetica-Bold')
      .fontSize(11)
      .text(
        'Thank you for being a lifesaver ❤️',
        40,
        doc.page.height - 60,
        {
          width: doc.page.width - 80,
          align: 'center'
        }
      );

    doc.end();
  } catch (err) {
    console.error('Certificate generation error:', err);
    res.status(500).send('Server Error');
  }
});


module.exports = router;