const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { MongoClient } = require('mongodb');

loadEnvFile();

const root = process.cwd();
const port = Number(process.env.PORT) || 3000;
const sessions = new Map();
let mongoClient;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

function loadEnvFile() {
  const file = path.join(process.cwd(), '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/i);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
}

function sendJson(response, status, body, headers = {}) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  response.end(JSON.stringify(body));
}

function cookies(request) {
  return Object.fromEntries((request.headers.cookie || '').split(';').filter(Boolean).map(pair => {
    const index = pair.indexOf('=');
    return [pair.slice(0, index).trim(), decodeURIComponent(pair.slice(index + 1).trim())];
  }));
}

function authenticated(request) {
  const session = sessions.get(cookies(request).craftLabSession);
  return Boolean(session && session.expires > Date.now());
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.on('data', chunk => { body += chunk; if (body.length > 2_000_000) request.destroy(); });
    request.on('end', () => { try { resolve(body ? JSON.parse(body) : {}); } catch { reject(new Error('Invalid JSON')); } });
    request.on('error', reject);
  });
}

async function database() {
  const uri = process.env.MONGODB_URI || process.env.DATABASE_URL;
  if (!uri) throw new Error('Missing MONGODB_URI in .env');
  if (!mongoClient) { mongoClient = new MongoClient(uri); await mongoClient.connect(); }
  return mongoClient.db(process.env.MONGODB_DB || 'craft_lab');
}

async function handleApi(request, response, route) {
  if (route === '/api/login' && request.method === 'POST') {
    if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) return sendJson(response, 500, { error: 'Set ADMIN_USERNAME and ADMIN_PASSWORD in .env' });
    const body = await readBody(request);
    if (body.username !== process.env.ADMIN_USERNAME || body.password !== process.env.ADMIN_PASSWORD) return sendJson(response, 401, { error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, { expires: Date.now() + 8 * 60 * 60 * 1000 });
    return sendJson(response, 200, { ok: true }, { 'Set-Cookie': `craftLabSession=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800` });
  }
  if (route === '/api/logout' && request.method === 'POST') {
    const token = cookies(request).craftLabSession;
    if (token) sessions.delete(token);
    return sendJson(response, 200, { ok: true }, { 'Set-Cookie': 'craftLabSession=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' });
  }
  if (route === '/api/data') {
    const collection = (await database()).collection('app_state');
    if (request.method === 'GET') return sendJson(response, 200, { data: (await collection.findOne({ _id: 'craft-lab' }))?.data || null });
    if (request.method === 'POST') {
      if (!authenticated(request)) return sendJson(response, 401, { error: 'ต้องเข้าสู่ระบบ Admin ก่อน' });
      const data = await readBody(request);
      if (!Array.isArray(data.recipes) || !Array.isArray(data.ingredients) || !Array.isArray(data.categories)) return sendJson(response, 400, { error: 'Invalid Craft Lab data' });
      await collection.updateOne({ _id: 'craft-lab' }, { $set: { data, updatedAt: new Date() } }, { upsert: true });
      return sendJson(response, 200, { ok: true });
    }
  }
  return sendJson(response, 404, { error: 'API route not found' });
}

http.createServer(async (request, response) => {
  try {
    const route = decodeURIComponent(request.url.split('?')[0]);
    if (route.startsWith('/api/')) return await handleApi(request, response, route);
    const relative = route === '/' ? '/index.html' : route;
    const file = path.resolve(root, `.${relative}`);
    if (!file.startsWith(root + path.sep)) return response.end('Forbidden');
    fs.readFile(file, (error, content) => {
      if (error) { response.writeHead(404); return response.end('Not found'); }
      response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
      response.end(content);
    });
  } catch (error) { console.error(error); sendJson(response, 500, { error: error.message }); }
}).listen(port, '127.0.0.1', () => console.log(`Local dev server: http://localhost:${port}`));
