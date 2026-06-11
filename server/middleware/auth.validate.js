import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const validate = (schema) => {
    return (req, res, next) => {
        try {
            schema.parse(req.body);
            next();
        } catch (error) {
            if (error.name === 'ZodError') {
                return res.status(400).json({
                    message: "Validation Error",
                    errors: error.errors.map(err => ({
                        field: err.path[0],
                        message: err.message
                    }))
                });
            }
            next(error);
        }
    };
};

export const protect = async (req, res, next) => {
    try {
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({ message: "Not authorized, no token" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = await User.findById(decoded.id).select('-password');

        if (!req.user) {
            return res.status(401).json({ message: "User not found" });
        }

        next();
    } catch (error) {
        console.error("Protect Error:", error.message);
        res.status(401).json({ message: "Not authorized, token failed" });
    }
};