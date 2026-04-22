const express = require('express');
const { WebSocketServer } = require('ws');
const http = require('http');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.static(path.join(__dirname, 'public')));

// STATE: { roomId: { clients: Set, history: [], users: Map(ws -> {name, color}) } }
const rooms = new Map();

wss.on('connection', (ws, req) => {
    const urlParams = new URLSearchParams(req.url.split('?')[1]);
    const roomId = urlParams.get('room') || 'default';
    const userId = uuidv4();

    if (!rooms.has(roomId)) {
        rooms.set(roomId, { clients: new Set(), history: [], users: new Map() });
    }
    const room = rooms.get(roomId);
    
    room.clients.add(ws);
    
    // Send history immediately
    ws.send(JSON.stringify({ type: 'INIT', data: room.history }));

    ws.on('message', (message) => {
        try {
            const parsed = JSON.parse(message);
            
            // 1. User Joined / Set Nickname
            if (parsed.type === 'JOIN') {
                room.users.set(ws, { name: parsed.name, color: parsed.color });
                // Broadcast that someone is here (trigger heartbeat)
                broadcast(room, { type: 'PRESENCE', userId, name: parsed.name }, ws);
            }

            // 2. Drawing & Stamps (Save to History)
            if (parsed.type === 'DRAW' || parsed.type === 'STAMP') {
                room.history.push(parsed);
                broadcast(room, parsed, ws);
            }
            
            // 3. Ephemeral Cursor (Do not save)
            if (parsed.type === 'CURSOR') {
                // Attach the nickname from server state so we don't trust client blindly
                const user = room.users.get(ws) || {};
                const cursorData = { type: 'CURSOR', userId, name: user.name, ...parsed };
                broadcast(room, cursorData, ws);
            }

            if (parsed.type === 'CLEAR') {
                room.history = [];
                broadcast(room, { type: 'CLEAR' }, null);
            }

        } catch (e) { console.error(e); }
    });

    ws.on('close', () => {
        room.clients.delete(ws);
        room.users.delete(ws);
        broadcast(room, { type: 'USER_LEFT', userId }, ws);
    });
});

function broadcast(room, data, senderWs) {
    const msg = JSON.stringify(data);
    for (const client of room.clients) {
        if (client !== senderWs && client.readyState === 1) {
            client.send(msg);
        }
    }
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});