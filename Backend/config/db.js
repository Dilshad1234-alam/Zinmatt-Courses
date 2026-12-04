const mongoose = require('mongoose');

let cachedConnectionPromise = null;

/**
 * Connect to MongoDB cleanly without duplicate connection loops.
 * @returns {Promise<typeof mongoose>}
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (cachedConnectionPromise) {
    return cachedConnectionPromise;
  }

  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/zinmatt_courses';

  cachedConnectionPromise = mongoose
    .connect(mongoUri)
    .then((conn) => {
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    })
    .catch((err) => {
      cachedConnectionPromise = null;
      throw err;
    });

  return cachedConnectionPromise;
};

module.exports = connectDB;
