import mongoose from "mongoose";

export async function connectDB() {
  try {
    const uri = "mongodb+srv://munendrashiv97:LQqr0hpvVgImu7Ql@playknow.yg0rt.mongodb.net/?retryWrites=true&w=majority&appName=playknow";

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log("Connected to MongoDB successfully");

    mongoose.connection.on("error", (err) => {
      console.error("MongoDB connection error:", err);
    });
  } catch (error) {
    console.error("MongoDB connection error:", error);
  }
}
