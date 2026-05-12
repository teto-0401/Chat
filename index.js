const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.static('public'));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

// simple in-memory message history (suitable for demo / Render)
const messages = [];

io.on('connection', (socket) => {
  console.log('connected:', socket.id);

  // client sends name after connecting
  socket.on('join', (name) => {
    socket.data.name = name || '匿名';
    // send existing history to the newly joined client
    socket.emit('history', messages);
    // notify others (optional)
    socket.broadcast.emit('notice', { text: `${socket.data.name} が参加しました` });
  });

  // receive message from a client
  socket.on('message', (text) => {
    const time = new Date().toISOString();
    const payload = { id: Date.now() + Math.random(), name: socket.data.name || '匿名', text, time };
    messages.push(payload);
    // emit to everyone
    io.emit('message', payload);
  });

  socket.on('disconnect', (reason) => {
    // do not remove history; clients can reconnect and receive history
    console.log('disconnected:', socket.id, reason);
  });
});

server.listen(port, () => {
  console.log(`Server listening on ${port}`);
});
