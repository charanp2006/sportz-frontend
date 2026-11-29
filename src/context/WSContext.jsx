import React, { useEffect, useMemo, useState } from 'react';
import { sportzWS } from '../services/websocket.js';
import { WSContext } from './ws-context.js';

export function WSProvider({ children }) {
  const [connectionState, setConnectionState] = useState(sportzWS.connectionState);

  useEffect(() => {
    const handleStateChange = (state) => setConnectionState(state);
    sportzWS.onStateChange = handleStateChange;
    sportzWS.connect();

    return () => {
      if (sportzWS.onStateChange === handleStateChange) sportzWS.onStateChange = null;
      sportzWS.disconnect();
    };
  }, []);

  const value = useMemo(() => ({ connectionState, ws: sportzWS }), [connectionState]);

  return <WSContext.Provider value={value}>{children}</WSContext.Provider>;
}
