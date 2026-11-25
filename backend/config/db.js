import mongoose from 'mongoose';

// In-Memory Data Store Fallback for instant zero-config setup
export const memoryDb = {
  users: [],
  branches: [],
  services: [],
  counters: [],
  tokens: [],
  feedback: [],
  queueEvents: [],
  otps: [],
  isUsingMemoryDb: false
};

export const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.log('ℹ️  No MONGODB_URI found in environment. Using SmartQ High-Performance In-Memory Data Store.');
    memoryDb.isUsingMemoryDb = true;
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    memoryDb.isUsingMemoryDb = false;
    return true;
  } catch (error) {
    console.warn(`⚠️  MongoDB Connection Warning (${error.message}). Falling back to SmartQ High-Performance In-Memory Data Store.`);
    memoryDb.isUsingMemoryDb = true;
    return false;
  }
};
