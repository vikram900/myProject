const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const MONGO_URI = 'mongodb+srv://chat-backend-user:uGCi6rK3It04E1WP@development-mongo.6qsjb.mongodb.net/chat';

async function createMissingUsers() {
  await mongoose.connect(MONGO_URI);

  const db = mongoose.connection.db;
  
  const usersCollection = db.collection('users');
  const driversCollection = db.collection('drivers');
  const operatorsCollection = db.collection('operators');
  const loginsCollection = db.collection('logins');

  const createdUsers = [];

  // Process Drivers
  const drivers = await driversCollection.find({ $or: [{ userId: null }, { userId: '' }] }).toArray();

  for (const driver of drivers) {
    const newUserId = uuidv4();

    const login = await loginsCollection.findOne({ driverId: driver.driverId });
    const password = login?.password || '';

    await usersCollection.insertOne({
      userId: newUserId,
      email: driver.email || '',
      phoneNumber: driver.phoneNumber || '',
      password,
      isDeleted: false,
      role: 'driver',
      createdOn: new Date(),
      modifiedOn: new Date(),
    });

    await driversCollection.updateOne({ _id: driver._id }, { $set: { userId: newUserId } });

    if (login) {
      await loginsCollection.updateOne({ _id: login._id }, { $set: { userId: newUserId } });
    }

    createdUsers.push({ type: 'driver', id: driver.driverId, userId: newUserId });
  }

  // Process Operators
  const operators = await operatorsCollection.find({ $or: [{ userId: null }, { userId: '' }] }).toArray();

  for (const operator of operators) {
    const newUserId = uuidv4();

    const login = await loginsCollection.findOne({ operatorId: operator.operatorId });
    const password = login?.password || '';

    await usersCollection.insertOne({
      userId: newUserId,
      email: operator.email || '',
      phoneNumber: operator.phoneNumber || '',
      password,
      isDeleted: false,
      role: 'operator',
      createdOn: new Date(),
      modifiedOn: new Date(),
    });

    await operatorsCollection.updateOne({ _id: operator._id }, { $set: { userId: newUserId } });

    if (login) {
      await loginsCollection.updateOne({ _id: login._id }, { $set: { userId: newUserId } });
    }

    createdUsers.push({ type: 'operator', id: operator.operatorId, userId: newUserId });
  }

  await mongoose.disconnect();
}

createMissingUsers().catch(err => {
  console.error('❌ Error occurred:', err);
  mongoose.disconnect();
});
