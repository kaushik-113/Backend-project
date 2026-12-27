const mongoose = require('mongoose');

/**
 * Establishes and manages the MongoDB Atlas connection using Mongoose.
 * Uses environment variables so credentials are never hardcoded in source files.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is missing in .env configuration');
  }

  // Register connection lifecycle listeners once before connecting
  mongoose.connection.on('error', (err) => {
    console.error('MongoDB runtime error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected');
  });

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 15000,
  });

  console.log(`MongoDB Atlas connected: host=${conn.connection.host}, db=${conn.connection.name}`);
  return conn;
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};

module.exports = {
  connectDB,
  disconnectDB,
};
