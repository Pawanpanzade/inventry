import mongoose from "mongoose";

const userShchema = new mongoose.Schema({
    name:{ type: String},
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true},
    address: { type: String},
    role: { type: String, enum:["admin","customer"] , default: "customer"},
    resetPasswordOtpHash: { type: String },
    resetPasswordOtpExpiresAt: { type: Date },
    resetPasswordOtpVerified: { type: Boolean, default: false }
})

const User = mongoose.models.User || mongoose.model("User", userShchema);
export default User;