const WS_URL = import.meta.env.VITE_WS_URL || `ws://${window.location.host}/ws`;

/**
 * Manages a single WebSocket connection with reconnect logic,
 * subscription management, and event callbacks.
 */
class SportzWebSocket {
  constructor() {
    this.ws = null;
    this.subscriptions = new Set();
    this.listeners = new Map(); // type -> Set<handler>
    this.reconnectTimer = null;
    this.reconnectDelay = 2000;
    this.maxReconnectDelay = 30000;
    this.shouldReconnect = false;
    this.connectionState = 'disconnected'; // 'connecting' | 'connected' | 'disconnected'
    this.onStateChange = null; // callback(state)
  }

  connect() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) return;
    if (this.ws && this.ws.readyState === WebSocket.CONNECTING) return;

    this.shouldReconnect = true;
    this._setState('connecting');

    try {
      this.ws = new WebSocket(WS_URL);

      this.ws.onopen = () => {
        this._setState('connected');
        this.reconnectDelay = 2000; // reset backoff

        // Re-subscribe to all tracked matches after reconnect
        for (const matchId of this.subscriptions) {
          this._send({ type: 'subscribe', matchId });
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          this._dispatch(message.type, message);
        } catch (e) {
          console.error('[WS] Failed to parse message:', e);
        }
      };

      this.ws.onerror = (error) => {
        console.error('[WS] Error:', error);
      };

      this.ws.onclose = () => {
        this._setState('disconnected');
        if (this.shouldReconnect) {
          this._scheduleReconnect();
        }
      };
    } catch (err) {
      console.error('[WS] Connection failed:', err);
      this._setState('disconnected');
      if (this.shouldReconnect) this._scheduleReconnect();
    }
  }

  disconnect() {
    this.shouldReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this._setState('disconnected');
  }

  subscribe(matchId) {
    this.subscriptions.add(matchId);
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this._send({ type: 'subscribe', matchId });
    }
  }

  unsubscribe(matchId) {
    this.subscriptions.delete(matchId);
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this._send({ type: 'unsubscribe', matchId });
    }
  }

  /**
   * Register a listener for a WebSocket message type.
   * Returns an unsubscribe function.
   */
  on(type, handler) {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type).add(handler);
    return () => this.listeners.get(type)?.delete(handler);
  }

  _send(payload) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  _dispatch(type, message) {
    const handlers = this.listeners.get(type);
    if (handlers) {
      for (const handler of handlers) {
        handler(message);
      }
    }
  }

  _setState(state) {
    this.connectionState = state;
    if (this.onStateChange) this.onStateChange(state);
  }

  _scheduleReconnect() {
    this.reconnectTimer = setTimeout(() => {
      this.reconnectDelay = Math.min(this.reconnectDelay * 1.5, this.maxReconnectDelay);
      this.connect();
    }, this.reconnectDelay);
  }
}

// Singleton instance shared across the app
export const sportzWS = new SportzWebSocket();
