const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/jwtConfig');


const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    jwt.verify(token, JWT_SECRET, (err, userPayload) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid or expired token.' });
        }
        
        req.user = userPayload; 
        next(); 
    });
};

module.exports = {
    authenticateToken,
};
