/* server.js */
const express = require('express');
const { WebSocketServer } = require('ws');
const http = require('http');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.static(path.join(__dirname, 'public')));

// STATE
// rooms = { roomId: { clients: Set, history: [], users: Map } }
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
    // Default user state
    room.users.set(ws, { id: userId, name: 'Anon', color: '#000' });
    
    // 1. Send History immediately
    ws.send(JSON.stringify({ type: 'HISTORY_SYNC', history: room.history }));
    broadcastPresence(room);

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            
            if (data.type === 'JOIN') {
                const user = room.users.get(ws);
                user.name = data.name || 'Anon';
                user.color = data.color || '#000';
                broadcastPresence(room);
            }
            
            else if (data.type === 'DRAW_POINT') {
                // Relay live drawing (ephemeral)
                broadcast(room, { ...data, userId }, ws);
            }
            
            else if (data.type === 'FINISH_STROKE') {
                // Save complete stroke to history
                const stroke = { ...data.stroke, userId, id: uuidv4() };
                room.history.push(stroke);
            }
            
            else if (data.type === 'UNDO') {
                // Remove the last stroke by THIS user
                const idx = findLastIndex(room.history, s => s.userId === userId);
                if (idx !== -1) {
                    room.history.splice(idx, 1);
                    // Force everyone to redraw
                    broadcast(room, { type: 'HISTORY_SYNC', history: room.history }, null); 
                }
            }
            
            else if (data.type === 'CLEAR') {
                room.history = [];
                broadcast(room, { type: 'HISTORY_SYNC', history: [] }, null);
            }
            
            else if (data.type === 'CURSOR') {
                broadcast(room, { ...data, userId }, ws);
            }

        } catch (e) { console.error(e); }
    });

    ws.on('close', () => {
        room.clients.delete(ws);
        room.users.delete(ws);
        broadcastPresence(room);
    });
});

function broadcast(room, data, senderWs) {
    const msg = JSON.stringify(data);
    for (const client of room.clients) {
        if (client !== senderWs && client.readyState === 1) client.send(msg);
    }
}

function broadcastPresence(room) {
    const users = Array.from(room.users.values());
    broadcast(room, { type: 'PRESENCE', users }, null); // Send to ALL
}

function findLastIndex(arr, predicate) {
    for (let i = arr.length - 1; i >= 0; i--) {
        if (predicate(arr[i])) return i;
    }
    return -1;
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));