import './env.js';
import mongoose from 'mongoose';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Copy .env.example to .env and add your MongoDB Atlas connection string.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 12000,
    maxPoolSize: 10,
  });

  const host = uri.startsWith('mongodb+srv://')
    ? uri.split('@')[1]?.split('/')[0] || 'MongoDB Atlas'
    : new URL(uri).host;
  console.log(`[db] connected to ${host} (${mongoose.connection.name})`);
  return mongoose.connection;
}
