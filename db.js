const RxDB = require('rxdb');
const { getRxStorageMemory } = require('rxdb/plugins/storage-memory');
const { wrappedValidateAjvStorage } = require('rxdb/plugins/validate-ajv');
const { randomUUID } = require('crypto');
const { RxDBDevModePlugin } = require('rxdb/plugins/dev-mode');

RxDB.addRxPlugin(RxDBDevModePlugin);

const userSchema = {
  title: 'user schema',
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id: { type: 'string', maxLength: 100 }, 
    name: { type: 'string', minLength: 1, maxLength: 120 },
    email: { type: 'string', minLength: 3, maxLength: 190 },
    password: { type: 'string', minLength: 1, maxLength: 255 }
  },
  required: ['id', 'name', 'email', 'password'],
  indexes: ['email']
};

const deviceSchema = {
  title: 'device schema',
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id: { type: 'string', maxLength: 100 },
    userId: { type: 'string' },
    name: { type: 'string' },
    type: { type: 'string' },
    serialNumber: { type: 'string' },
    status: { type: 'string' }
  },
  required: ['id', 'userId', 'name', 'type', 'serialNumber', 'status']
};

async function initDatabase() {
  try {
    const storage = wrappedValidateAjvStorage({
      storage: getRxStorageMemory()
    });

    const db = await RxDB.createRxDatabase({
      name: 'tp7_db_final_v3', 
      storage: storage,
      ignoreDuplicate: true,
      multiInstance: false
    });

    await db.addCollections({
      users: { schema: userSchema },
      devices: { schema: deviceSchema }
    });

    console.log("Base de données initialisée avec succès !");

    return {
      db,
      users: db.users,
      devices: db.devices,
      createId: () => randomUUID()
    };
  } catch (err) {
    console.error("ERREUR INITIALISATION DB:", err);
    throw err;
  }
}

module.exports = initDatabase();

