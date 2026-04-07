const crypto = require('crypto');
const dbPromise = require('./db');

const toJson = (doc) => (doc ? doc.toJSON() : null);

module.exports = {

  // USERS
  user: async ({ id }) => {
    const db = await dbPromise;
    const doc = await db.users.findOne(id).exec();
    return toJson(doc);
  },

  users: async () => {
    const db = await dbPromise;
    const docs = await db.users.find().exec();
    return docs.map(doc => doc.toJSON());
  },

  addUser: async ({ name, email, password }) => {
    const db = await dbPromise;
    const user = await db.users.insert({
      id: crypto.randomUUID(),
      name,
      email,
      password
    });
    return user.toJSON();
  },

  updateUser: async ({ id, name, email, password }) => {
    const db = await dbPromise;
    const doc = await db.users.findOne(id).exec();
    if (!doc) return null;

    const updated = await doc.incrementalPatch({
      name,
      email,
      password
    });

    return updated.toJSON();
  },

  deleteUser: async ({ id }) => {
    const db = await dbPromise;

    const user = await db.users.findOne(id).exec();
    if (!user) return false;

    // supprimer devices liés
    const devices = await db.devices.find({
      selector: { userId: id }
    }).exec();

    for (const d of devices) {
      await d.remove();
    }

    await user.remove();
    return true;
  },

  // DEVICES
  devices: async () => {
    const db = await dbPromise;
    const docs = await db.devices.find().exec();
    return docs.map(doc => doc.toJSON());
  },

  device: async ({ id }) => {
    const db = await dbPromise;
    const doc = await db.devices.findOne(id).exec();
    return toJson(doc);
  },

  addDevice: async ({ userId, name, type, serialNumber, status }) => {
    const db = await dbPromise;

    const user = await db.users.findOne(userId).exec();
    if (!user) throw new Error("User not found");

    const device = await db.devices.insert({
      id: crypto.randomUUID(),
      userId,
      name,
      type,
      serialNumber,
      status
    });

    return device.toJSON();
  },

  updateDevice: async ({ id, name, type, serialNumber, status }) => {
    const db = await dbPromise;
    const doc = await db.devices.findOne(id).exec();
    if (!doc) return null;

    const updated = await doc.incrementalPatch({
      name,
      type,
      serialNumber,
      status
    });

    return updated.toJSON();
  },

  deleteDevice: async ({ id }) => {
    const db = await dbPromise;
    const doc = await db.devices.findOne(id).exec();
    if (!doc) return false;

    await doc.remove();
    return true;
  }
};