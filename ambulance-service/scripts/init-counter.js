const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://chat-backend-user:uGCi6rK3It04E1WP@development-mongo.6qsjb.mongodb.net/chat';

async function initializeCounter() {
  try {
    await mongoose.connect(MONGO_URI);

    const db = mongoose.connection.db;
    const countersCollection = db.collection('counters');

    // Check if bookingPayment counter already exists
    const existingCounter = await countersCollection.findOne({ name: 'bookingPayment' });
    
    if (!existingCounter) {
      // Initialize the counter starting from 1
      await countersCollection.insertOne({
        name: 'bookingPayment',
        sequence_value: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

  } catch (error) {
    console.error('❌ Error initializing counter:', error);
  } finally {
    await mongoose.disconnect();
  }
}

initializeCounter();
