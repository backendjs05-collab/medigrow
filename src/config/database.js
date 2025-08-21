const mongoose = require("mongoose");

const connectDB = async () => {
	try {
		const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/larnik";
		await mongoose.connect(uri);
		console.log(`✅ MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
	} catch (error) {
		console.error("❌ MongoDB Connection Failed:", error);
		process.exit(1);
	}
};

module.exports = connectDB;
