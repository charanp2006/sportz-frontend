import React, { createContext, useContext, useEffect, useState } from 'react';
import { sportzWS } from '../services/websocket.js';

const WSContext = createContext(null);

export function WSProvider({ children }) {
  const [connectionState, setConnectionState] = useState('disconnected');

  useEffect(() => {
    sportzWS.onStateChange = (state) => setConnectionState(state);
    sportzWS.connect();

    return () => {
      sportzWS.onStateChange = null;
      sportzWS.disconnect();
    };
  }, []);

  return (
    <WSContext.Provider value={{ connectionState, ws: sportzWS }}>
      {children}
    </WSContext.Provider>
  );
}

export function useWS() {
  const ctx = useContext(WSContext);
  if (!ctx) throw new Error('useWS must be used within WSProvider');
  return ctx;
}
