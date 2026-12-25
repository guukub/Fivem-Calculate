const { MongoClient } = require('mongodb');

const globalForMongo = globalThis;
const clientPromise = globalForMongo.__craftLabMongoClientPromise || (async () => {
  const uri = process.env.DATABASE_URL || process.env.MONGODB_URI;
  if (!uri) throw new Error('Missing DATABASE_URL or MONGODB_URI');
  const client = new MongoClient(uri);
  await client.connect();
  globalForMongo.__craftLabMongoClientPromise = Promise.resolve(client);
  return client;
})();

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || 'craft_lab');
    const collection = db.collection('app_state');

    if (req.method === 'GET') {
      const document = await collection.findOne({ _id: 'craft-lab' });
      return res.status(200).json({ data: document?.data || null });
    }

    if (req.method === 'POST') {
      const data = req.body;
      if (!data || !Array.isArray(data.recipes) || !Array.isArray(data.ingredients) || !Array.isArray(data.categories)) {
        return res.status(400).json({ error: 'Invalid Craft Lab data' });
      }
      await collection.updateOne(
        { _id: 'craft-lab' },
        { $set: { data, updatedAt: new Date() } },
        { upsert: true }
      );
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Craft Lab MongoDB API error:', error);
    return res.status(500).json({ error: 'Database connection failed' });
  }
};
