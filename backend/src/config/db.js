import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  // Runtime events: Mongoose handles reconnects itself after the first connect
  mongoose.connection.on('error', (err) => {
    console.error('MongoDB runtime error:', err.message);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected');
  });

  try {
    const conn = await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 10_000,
    });
    // Log host and db name only, never the URI (it contains the password)
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
}
