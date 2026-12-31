import '../config/env.js';
import { connectDatabase } from '../config/db.js';
import { seedDatabase } from '../utils/seedData.js';
import mongoose from 'mongoose';

try {
  await connectDatabase();
  await seedDatabase();
} catch (err) {
  console.error('[seed] failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
