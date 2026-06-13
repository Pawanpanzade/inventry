import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import User from '../models/User.js';

const otpExpiryMinutes = 10;

const createOtp = () => String(Math.floor(100000 + Math.random() * 900000));

const createMailer = () => {
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (!smtpHost || !smtpUser || !smtpPass) {
        throw new Error('Missing SMTP credentials');
    }

    if (
        smtpHost.includes('smtp.mailtrap.io') ||
        smtpUser.includes('your-smtp-username') ||
        smtpPass.includes('your-smtp-password')
    ) {
        throw new Error('SMTP credentials are still placeholders in server/.env');
    }

    return nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
            user: smtpUser,
            pass: smtpPass,
        },
    });
};

const login = async (req, res) => {
    try{
        const {email, password} = req.body;
        const user = await User.findOne({email});
        if(!user){
            return res.status(401).json({success:false, message: "User not found"});
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(401).json({success:false, message: "Invalid credentials"});
        }

        const token = jwt.sign({id: user._id, role: user.role}, process.env.JWT_SECRET, {expiresIn: '2d'});

        return res.status(200).json({success:true, message: " Login Successful" , token, user: {id: user._id, name: user.name, email: user.email, role: user.role}});
    } catch(error){
        
        return res.status(500).json({success:false, message: "Server error"});
    }
}

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const otp = createOtp();
        const otpHash = await bcrypt.hash(otp, 10);
        const otpExpiresAt = new Date(Date.now() + otpExpiryMinutes * 60 * 1000);

        user.resetPasswordOtpHash = otpHash;
        user.resetPasswordOtpExpiresAt = otpExpiresAt;
        user.resetPasswordOtpVerified = false;
        await user.save();

        const transporter = createMailer();
        await transporter.sendMail({
            from: process.env.MAIL_FROM || process.env.SMTP_USER,
            to: user.email,
            subject: 'Your password reset OTP',
            text: `Your OTP is ${otp}. It expires in ${otpExpiryMinutes} minutes.`,
            html: `<p>Your OTP is <strong>${otp}</strong>.</p><p>It expires in ${otpExpiryMinutes} minutes.</p>`,
        });

        return res.status(200).json({ success: true, message: 'OTP sent to your email' });
    } catch (error) {
        const message = error.message || 'Server error';
        const statusCode = message.includes('SMTP credentials') ? 400 : 500;
        return res.status(statusCode).json({ success: false, message });
    }
};

const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ success: false, message: 'Email and OTP are required' });
        }

        const user = await User.findOne({ email });
        if (!user || !user.resetPasswordOtpHash || !user.resetPasswordOtpExpiresAt) {
            return res.status(400).json({ success: false, message: 'OTP request not found' });
        }

        if (user.resetPasswordOtpExpiresAt.getTime() < Date.now()) {
            return res.status(400).json({ success: false, message: 'OTP expired' });
        }

        const isMatch = await bcrypt.compare(String(otp), user.resetPasswordOtpHash);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        }

        user.resetPasswordOtpVerified = true;
        await user.save();

        return res.status(200).json({ success: true, message: 'OTP verified successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { email, newPassword } = req.body;

        if (!email || !newPassword) {
            return res.status(400).json({ success: false, message: 'Email and new password are required' });
        }

        const user = await User.findOne({ email });
        if (!user || !user.resetPasswordOtpVerified) {
            return res.status(400).json({ success: false, message: 'OTP not verified' });
        }

        if (!user.resetPasswordOtpExpiresAt || user.resetPasswordOtpExpiresAt.getTime() < Date.now()) {
            return res.status(400).json({ success: false, message: 'OTP expired' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.resetPasswordOtpHash = undefined;
        user.resetPasswordOtpExpiresAt = undefined;
        user.resetPasswordOtpVerified = false;
        await user.save();

        return res.status(200).json({ success: true, message: 'Password reset successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

export {login, forgotPassword, verifyOtp, resetPassword};