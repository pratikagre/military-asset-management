const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'military_super_secret_key';

const authenticate = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

    try {
        const decoded = jwt.verify(token.replace('Bearer ', ''), JWT_SECRET);
        req.user = decoded;
        next();
    } catch (ex) {
        res.status(400).json({ error: 'Invalid token.' });
    }
};

const authorize = (roles = []) => {
    if (typeof roles === 'string') {
        roles = [roles];
    }

    return [
        authenticate,
        (req, res, next) => {
            if (roles.length && !roles.includes(req.user.role)) {
                return res.status(403).json({ error: 'Access denied. You do not have permission to perform this action.' });
            }
            next();
        }
    ];
};

module.exports = { authenticate, authorize, JWT_SECRET };
