const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

const poll = {
  question: 'Which feature should we ship next?',
  options: [
    { id: 'chat', label: 'Realtime chat', votes: 0 },
    { id: 'reactions', label: 'Live reactions', votes: 0 },
    { id: 'analytics', label: 'Smart analytics', votes: 0 },
  ],
};

function getPollState() {
  const totalVotes = poll.options.reduce((sum, option) => sum + option.votes, 0);

  return {
    question: poll.question,
    totalVotes,
    options: poll.options.map((option) => ({
      ...option,
      percentage: totalVotes === 0 ? 0 : Math.round((option.votes / totalVotes) * 100),
    })),
  };
}

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  socket.emit('poll:update', getPollState());

  socket.on('vote', ({ optionId }) => {
    const option = poll.options.find((item) => item.id === optionId);

    if (!option) {
      return;
    }

    option.votes += 1;
    io.emit('poll:update', getPollState());
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Poll server listening on port ${PORT}`);
});
