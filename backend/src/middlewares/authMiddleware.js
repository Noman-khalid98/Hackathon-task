
const jwt = require("jsonwebtoken")

const ensureAuthenticated = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        return res.status(401)
            .json({ 
                success: false,
                message: 'Unauthorized, JWT token is required' 
            });
    }

    // Extract token from "Bearer <token>" format
    const token = authHeader.startsWith('Bearer ') 
        ? authHeader.slice(7) 
        : authHeader;

    if (!token) {
        return res.status(401)
            .json({ 
                success: false,
                message: 'Unauthorized, JWT token is required' 
            });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key');
        req.user = decoded;
        next();
    } catch (err) {
        console.error('JWT verification error:', err.message);
        return res.status(401)
            .json({ 
                success: false,
                message: 'Unauthorized, JWT token is invalid or expired' 
            });
    }
}

module.exports = ensureAuthenticated