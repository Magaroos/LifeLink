const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
    // Get token from the 'x-auth-token' header
    const token = req.header('x-auth-token');

    // Check if token doesn't exist
    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    // Verify token
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // Add the user payload (id, role) from the token to the request object
        req.user = decoded; 
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};
