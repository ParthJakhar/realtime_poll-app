import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:3001', {
  transports: ['websocket'],
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

function App() {
  const [poll, setPoll] = useState(null);
  const [selectedOption, setSelectedOption] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('connecting');

  useEffect(() => {
    const handleConnect = () => setConnectionStatus('connected');
    const handleDisconnect = () => setConnectionStatus('disconnected');
    const handleConnectError = () => setConnectionStatus('reconnecting');
    const handlePollUpdate = (nextPoll) => {
      setPoll(nextPoll);
      setConnectionStatus('connected');
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('poll:update', handlePollUpdate);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('poll:update', handlePollUpdate);
    };
  }, []);

  const castVote = (optionId) => {
    if (!poll) {
      return;
    }

    setSelectedOption(optionId);
    socket.emit('vote', { optionId });
  };

  if (!poll) {
    return (
      <div className="app-shell">
        <div className="card loading-card">Loading poll…</div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="card">
        <div className="card-top">
          <div>
            <p className="eyebrow">Realtime poll</p>
            <h1>{poll.question}</h1>
          </div>
          <span className={`status-pill ${connectionStatus}`}>{connectionStatus}</span>
        </div>

        <p className="summary">{poll.totalVotes} votes cast so far</p>

        <div className="options">
          {poll.options.map((option) => (
            <button
              key={option.id}
              className={`option ${selectedOption === option.id ? 'selected' : ''}`}
              onClick={() => castVote(option.id)}
            >
              <div className="option-row">
                <span>{option.label}</span>
                <strong>{option.votes} votes</strong>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${option.percentage}%` }} />
              </div>
              <span className="percent">{option.percentage}%</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
