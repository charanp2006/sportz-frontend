import React from 'react';
import { useWS } from '../hooks/useWS.js';

function ConnectionBadge({ state }) {
  const configs = {
    connected: {
      dot: 'bg-green-500',
      text: 'LIVE CONNECTED',
      ring: 'border-gray-200',
      textColor: 'text-gray-900',
    },
    connecting: {
      dot: 'bg-yellow-400 animate-pulse',
      text: 'CONNECTING...',
      ring: 'border-gray-200',
      textColor: 'text-gray-600',
    },
    disconnected: {
      dot: 'bg-gray-400',
      text: 'OFFLINE',
      ring: 'border-gray-300',
      textColor: 'text-gray-500',
    },
  };

  const cfg = configs[state] || configs.disconnected;

  return (
    <div
      className={`flex items-center gap-2 px-4 py-2 rounded-full border ${cfg.ring} bg-white shadow-sm`}
      role="status"
      aria-label={`WebSocket connection ${cfg.text}`}
    >
      <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot} live-dot`} />
      <span className={`text-xs font-bold tracking-wider ${cfg.textColor}`}>
        {cfg.text}
      </span>
    </div>
  );
}

export default function Header() {
  const { connectionState } = useWS();

  return (
    <header className="mb-6">
      <div
        className="flex items-center justify-between px-7 py-5 rounded-2xl"
        style={{ background: '#F5C800', border: '2px solid #111' }}
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Sportz
          </h1>
          <p className="text-sm text-gray-700 font-medium mt-0.5">
            Real-time match data demo
          </p>
        </div>
        <ConnectionBadge state={connectionState} />
      </div>
    </header>
  );
}
