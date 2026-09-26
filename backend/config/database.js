const mongoose = require('mongoose');

const connectDB = async (maxRetries = 5, retryDelayMs = 3000) => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/careersyncai';

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const conn = await mongoose.connect(mongoURI);
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      console.error(`MongoDB connection attempt ${attempt}/${maxRetries} failed: ${error.message}`);
      if (attempt < maxRetries) {
        console.log(`Retrying MongoDB connection in ${retryDelayMs / 1000}s...`);
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
      } else {
        console.error('MongoDB connection could not be established after maximum retries. Continuing in degraded mode.');
      }
    }
  }
};

module.exports = connectDB;
