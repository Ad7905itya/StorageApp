import { Session } from "../models/Session.js";
import User from "../models/User.js";
import jwt from 'jsonwebtoken';

export default async function checkAuth(req, res, next) {
    try {
        const { token } = req.cookies;

        if (!token) {
            return res.status(401).json({ error: 'Authentication required' });
        }

        const { userId } = jwt.verify(token, process.env.MY_SECRET_KEY);
        const session = await Session.findOne({ _id: userId });
        if (!session) {
            return res.status(401).json({ error: 'Session expired. Please login again.' });
        }
        const user = await User.findOne({ _id: session.userId }).select("-password");

        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }

        req.user = user;
        req.session = session;
        next();
    }
    catch (err) {
        console.log(err)
        return res.status(401).json({ error: 'Invalid session' });
    }
}