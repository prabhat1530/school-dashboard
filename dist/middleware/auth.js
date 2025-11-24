"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.allowRoles = exports.authGuard = void 0;
const jwt_1 = require("../utils/jwt");
const authGuard = (req, res, next) => {
    const header = req.headers.authorization;
    if (!header) {
        return res.status(401).json({ message: 'Missing authorization header' });
    }
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Invalid authorization header' });
    }
    try {
        const payload = (0, jwt_1.verifyToken)(token);
        req.user = payload;
        return next();
    }
    catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
};
exports.authGuard = authGuard;
const allowRoles = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Insufficient permissions' });
    }
    return next();
};
exports.allowRoles = allowRoles;
//# sourceMappingURL=auth.js.map