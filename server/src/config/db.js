const mongoose = require('mongoose');

async function connectDB(uri) {
  if (!uri) throw new Error('MONGODB_URI is not set');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  // Make sure the 2dsphere and compound indexes declared on the models exist.
  await mongoose.syncIndexes();
  console.log('MongoDB connected');
}

module.exports = connectDB;
