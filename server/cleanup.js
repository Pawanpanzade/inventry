import mongoose from "mongoose";

const cleanupDB = async () => {
    try {
        const mongoURI = "mongodb://localhost:27017/pos-db"; // Adjust if needed
        await mongoose.connect(mongoURI);
        console.log("MongoDB connected");

        // Drop the entire categories collection
        await mongoose.connection.collection("categories").drop();
        console.log("Categories collection dropped successfully");

        // Disconnect
        await mongoose.disconnect();
        console.log("Database cleanup completed");
        process.exit(0);
    } catch (error) {
        console.error("Cleanup error:", error.message);
        process.exit(1);
    }
};

cleanupDB();
