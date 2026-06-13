import User from '../models/User.js';
import bcrypt from 'bcrypt';

const addUser= async (req, res) => { 
    try {
        const { name, email, password, address, role} = req.body;

        if (!name || !email || !password || !address || !role) {
            return res.status(400).json({ success: false, message: "All fields are required" });
        }

        const exUser = await User.findOne({ email});
        if (exUser) {
            return res.status(400).json({ success: false, message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({ 
            name: name.trim(),
            email: email.trim(),
            password: hashedPassword,
            address: address.trim(),
            role: role.trim(),
        });

        await newUser.save();
        return res.status(201).json({ success: true, message: "User added successfully", user: newUser });
    } catch (error) {
        console.error("Error adding user:", error);
        
        return res.status(500).json({ success: false, message: "Server Error" });
    }
}

const getUsers = async (req, res) => {
    try {
        const users = await User.find();
        return res.status(200).json({ success: true, users });
    } catch (error) {
        console.error("Error fetching users:", error);
        return res.status(500).json({ success: false, message: "Server Error in getting the users" });
    }
}

const getUser = async (req, res) => {
    try {
        const userId = req.user.id; // Assuming authMiddleware sets req.user

        const user = await User.findById(userId).select('-password'); // Exclude password
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        return res.status(200).json({ success: true, user });
    } catch (error) {
        console.error("Error fetching user profile:", error);
        return res.status(500).json({ success: false, message: "Server Error" });
    }
}

const updateUserProfile = async (req, res) => {
    try {
        const userId = req.user.id; 
        const { name, email, address, password} = req.body;
        const updateData = {name, email, address};

        if (password && password.trim() !== "") {
            const hashedPassword = await bcrypt.hash(password, 10);
            updateData.password = hashedPassword;
        }

        const user = await User.findByIdAndUpdate(userId, updateData, { new: true }).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        return res.status(200).json({ success: true, message: "Profile updated successfully", user });
    } catch (error) {
        console.error("Error updating user profile:", error);
        return res.status(500).json({ success: false, message: "Server Error" });
    }
}






const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const existingUser = await User.findById(id);
        if (!existingUser) {
            return res.status(400).json({ success: false, message: "User not found" });
        }
        await User.findByIdAndDelete(id);
        return res.status(200).json({ success: true, message: "User deleted successfully" });
    }
    catch (error) {
        console.error("Error deleting user:", error);
        return res.status(500).json({ success: false, message: "Server Error" });
    }
}


export { addUser, getUsers, deleteUser,  getUser, updateUserProfile };