import User from '../models/User.js';

export const getAllUsers = async (req, res) => {
    try {
        // Agar user authenticated nahi hai to error
        if (!req.user) {
            return res.status(401).json({ message: "Not authorized" });
        }

        const { search } = req.query;

        const query = { 
            _id: { $ne: req.user._id }   // current user ko exclude
        };

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const users = await User.find(query)
            .select('name email role createdAt')
            .sort({ name: 1 })
            .limit(30);   // temporary limit for safety

        res.json(users);
    } catch (error) {
        console.error("Get Users Error:", error);
        res.status(500).json({ message: "Failed to fetch users" });
    }
};