const fs = require('fs');
const path = require('path');
const express = require('express');
const { buildSchema } = require('graphql');
const { createHandler } = require('graphql-http/lib/use/express');

const dbPromise = require('./db');
const userResolver = require('./userResolver');

const app = express();
const port = 5000;

app.use(express.json());

// GraphQL
const schema = buildSchema(
  fs.readFileSync(path.join(__dirname, 'schema.gql'), 'utf8')
);

app.all('/graphql', createHandler({
  schema,
  rootValue: userResolver
}));

// -------- USERS --------
app.get('/users', async (req, res) => {
  const db = await dbPromise;
  const docs = await db.users.find().exec();
  res.json(docs.map(doc => doc.toJSON()));
});

app.get('/users/:id', async (req, res) => {
  const db = await dbPromise;
  const doc = await db.users.findOne(req.params.id).exec();

  if (!doc) return res.status(404).json({ error: 'User not found' });

  res.json(doc.toJSON());
});

app.post('/users', async (req, res) => {
  try {
    const user = await userResolver.addUser(req.body);
    res.status(201).json(user);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.put('/users/:id', async (req, res) => {
  const user = await userResolver.updateUser({
    id: req.params.id,
    ...req.body
  });

  if (!user) return res.status(404).json({ error: 'User not found' });

  res.json(user);
});

app.delete('/users/:id', async (req, res) => {
  const ok = await userResolver.deleteUser({ id: req.params.id });

  if (!ok) return res.status(404).json({ error: 'User not found' });

  res.json({ message: 'deleted' });
});

// -------- DEVICES --------
app.get('/devices', async (req, res) => {
  const db = await dbPromise;
  const docs = await db.devices.find().exec();
  res.json(docs.map(doc => doc.toJSON()));
});

app.get('/devices/:id', async (req, res) => {
  const db = await dbPromise;
  const doc = await db.devices.findOne(req.params.id).exec();

  if (!doc) return res.status(404).json({ error: 'Device not found' });

  res.json(doc.toJSON());
});

app.post('/devices', async (req, res) => {
  try {
    const device = await userResolver.addDevice(req.body);
    res.status(201).json(device);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.put('/devices/:id', async (req, res) => {
  const device = await userResolver.updateDevice({
    id: req.params.id,
    ...req.body
  });

  if (!device) return res.status(404).json({ error: 'Device not found' });

  res.json(device);
});

app.delete('/devices/:id', async (req, res) => {
  const ok = await userResolver.deleteDevice({ id: req.params.id });

  if (!ok) return res.status(404).json({ error: 'Device not found' });

  res.json({ message: 'deleted' });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});