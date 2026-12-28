const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, `http://${req.headers.host}`).pathname;
  const file = pathname === '/' ? '/index.html' : pathname;
  const full = path.join(__dirname, 'public', path.normalize(file).replace(/^[/\\]+/, ''));
  if (!full.startsWith(path.join(__dirname, 'public'))) { res.writeHead(403).end(); return; }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404).end('Not found'); return; }
    const ext = path.extname(full);
    const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8' };
    res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream', 'Cache-Control':'no-store' });
    res.end(data);
  });
});

const wss = new WebSocket.Server({ server });
const rooms = new Map();
function send(ws, obj) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(obj)); }
function cleanRoom(room) {
  if (room && room.size === 0) rooms.delete(room.key);
}
wss.on('connection', ws => {
  ws.on('message', raw => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (msg.type === 'join') {
      const phone = String(msg.phone || '').replace(/\D/g, '');
      const pin = String(msg.pin || '');
      const role = msg.role;
      if (phone.length < 8 || phone.length > 15 || !/^\d{6}$/.test(pin) || !['camera','viewer'].includes(role)) {
        send(ws, { type:'error', message:'Masukkan nomor HP 8–15 digit dan PIN 6 digit.' }); return;
      }
      // Room key stays in server memory only; no phone number or PIN is written to disk.
      const key = `${phone}:${pin}`;
      let room = rooms.get(key);
      if (!room) { room = { key, camera:null, viewer:null, size:0 }; rooms.set(key, room); }
      if (room[role] && room[role] !== ws) { send(ws, { type:'error', message:'Peran ini sudah terisi. Gunakan perangkat/peran lain.' }); return; }
      if (room.size >= 2 && room[role] !== ws) { send(ws, { type:'error', message:'Ruang sudah penuh.' }); return; }
      ws.room = room; ws.role = role; room[role] = ws; room.size++;
      send(ws, { type:'joined', role });
      const peer = role === 'camera' ? room.viewer : room.camera;
      if (peer) { send(ws, { type:'peer-ready' }); send(peer, { type:'peer-ready' }); }
      return;
    }
    const room = ws.room;
    if (!room) return;
    if (['offer','answer','ice','hangup'].includes(msg.type)) {
      const peer = ws.role === 'camera' ? room.viewer : room.camera;
      if (peer) send(peer, msg);
      if (msg.type === 'hangup') send(ws, { type:'peer-left' });
    }
  });
  ws.on('close', () => {
    const room = ws.room;
    if (!room) return;
    if (room[ws.role] === ws) { room[ws.role] = null; room.size--; }
    const peer = ws.role === 'camera' ? room.viewer : room.camera;
    if (peer) send(peer, { type:'peer-left' });
    cleanRoom(room);
  });
});
server.listen(PORT, '0.0.0.0', () => console.log(`Apraesha Security listening on ${PORT}`));
