function resolveWsUrl() {
  const configured = import.meta.env.VITE_WS_URL;
  if (configured) return configured;
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

class SportzWebSocket {
  constructor() {
    this.ws = null;
    this.subscriptions = new Set();
    this.listeners = new Map();
    this.reconnectTimer = null;
    this.reconnectDelay = 2000;
    this.maxReconnectDelay = 30000;
    this.shouldReconnect = false;
    this.connectionState = 'disconnected';
    this.onStateChange = null;
  }

  connect() {
    if (this.ws && [WebSocket.OPEN, WebSocket.CONNECTING].includes(this.ws.readyState)) return;

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.shouldReconnect = true;
    this._setState('connecting');

    try {
      this.ws = new WebSocket(resolveWsUrl());
    } catch (error) {
      console.error('[WS] Connection failed:', error);
      this._setState('disconnected');
      this._scheduleReconnect();
      return;
    }

    const socket = this.ws;

    socket.onopen = () => {
      this.reconnectDelay = 2000;
      this._setState('connected');
      for (const matchId of this.subscriptions) {
        this._send({ type: 'subscribe', matchId });
      }
    };

    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        this._dispatch(message?.type, message);
      } catch (error) {
        console.error('[WS] Failed to parse message:', error);
      }
    };

    socket.onerror = (error) => {
      console.error('[WS] Error:', error);
    };

    socket.onclose = () => {
      if (this.ws === socket) this.ws = null;
      this._setState('disconnected');
      if (this.shouldReconnect) this._scheduleReconnect();
    };
  }

  disconnect() {
    this.shouldReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      const socket = this.ws;
      this.ws = null;
      socket.onclose = null;
      socket.close();
    }
    this._setState('disconnected');
  }

  subscribe(matchId) {
    const id = Number(matchId);
    if (!Number.isSafeInteger(id) || id <= 0) return;
    this.subscriptions.add(id);
    this._send({ type: 'subscribe', matchId: id });
  }

  unsubscribe(matchId) {
    const id = Number(matchId);
    if (!Number.isSafeInteger(id) || id <= 0) return;
    this.subscriptions.delete(id);
    this._send({ type: 'unsubscribe', matchId: id });
  }

  on(type, handler) {
    if (!type || typeof handler !== 'function') return () => {};
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(handler);
    return () => {
      const handlers = this.listeners.get(type);
      handlers?.delete(handler);
      if (handlers?.size === 0) this.listeners.delete(type);
    };
  }

  _send(payload) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    try {
      this.ws.send(JSON.stringify(payload));
    } catch (error) {
      console.error('[WS] Failed to send message:', error);
    }
  }

  _dispatch(type, message) {
    const handlers = this.listeners.get(type);
    if (!handlers) return;
    for (const handler of handlers) {
      try {
        handler(message);
      } catch (error) {
        console.error('[WS] Listener failed:', error);
      }
    }
  }

  _setState(state) {
    this.connectionState = state;
    if (typeof this.onStateChange === 'function') this.onStateChange(state);
  }

  _scheduleReconnect() {
    if (this.reconnectTimer || !this.shouldReconnect) return;
    const jitter = 0.8 + Math.random() * 0.4;
    const delay = Math.min(this.reconnectDelay * jitter, this.maxReconnectDelay);
    this.reconnectDelay = Math.min(this.reconnectDelay * 1.5, this.maxReconnectDelay);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }
}

export const sportzWS = new SportzWebSocket();
