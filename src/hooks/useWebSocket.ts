import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { authService } from '@/services/auth.service';
import type { SocketEvent } from '@/types';

interface UseWebSocketOptions {
  autoConnect?: boolean;
  reconnectAttempts?: number;
  reconnectDelay?: number;
}

interface UseWebSocketReturn {
  socket: Socket | null;
  connected: boolean;
  connecting: boolean;
  error: string | null;
  connect: () => void;
  disconnect: () => void;
  emit: (event: string, data?: any) => void;
  on: (event: string, handler: (...args: any[]) => void) => void;
  off: (event: string, handler?: (...args: any[]) => void) => void;
}

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3000';

export function useWebSocket(options: UseWebSocketOptions = {}): UseWebSocketReturn {
  const {
    autoConnect = true,
    reconnectAttempts = 5,
    reconnectDelay = 1000
  } = options;

  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reconnectCount = useRef(0);
  const reconnectTimeout = useRef<NodeJS.Timeout>();

  const connect = () => {
    if (socket?.connected || connecting) {
      return;
    }

    const token = authService.getCurrentToken();
    if (!token) {
      setError('No authentication token available');
      return;
    }

    setConnecting(true);
    setError(null);

    const newSocket = io(WS_URL, {
      auth: {
        token
      },
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true
    });

    // Connection event handlers
    newSocket.on('connect', () => {
      console.log('✅ WebSocket connected');
      setConnected(true);
      setConnecting(false);
      setError(null);
      reconnectCount.current = 0;
    });

    newSocket.on('disconnect', (reason) => {
      console.log('❌ WebSocket disconnected:', reason);
      setConnected(false);
      setConnecting(false);

      // Auto-reconnect if not manually disconnected
      if (reason !== 'io client disconnect' && reconnectCount.current < reconnectAttempts) {
        scheduleReconnect();
      }
    });

    newSocket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      setError(`Connection failed: ${error.message}`);
      setConnecting(false);

      // Try to reconnect
      if (reconnectCount.current < reconnectAttempts) {
        scheduleReconnect();
      } else {
        setError('Unable to connect after multiple attempts');
      }
    });

    newSocket.on('authenticated', (data) => {
      console.log('✅ WebSocket authenticated:', data);
    });

    newSocket.on('authentication_error', (error) => {
      console.error('WebSocket authentication error:', error);
      setError('Authentication failed');
      newSocket.disconnect();
    });

    newSocket.on('error', (error) => {
      console.error('WebSocket error:', error);
      setError(error.message || 'Unknown socket error');
    });

    setSocket(newSocket);
  };

  const scheduleReconnect = () => {
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
    }

    const delay = reconnectDelay * Math.pow(2, reconnectCount.current);
    reconnectCount.current++;

    console.log(`Reconnecting in ${delay}ms (attempt ${reconnectCount.current}/${reconnectAttempts})`);

    reconnectTimeout.current = setTimeout(() => {
      setConnecting(true);
      connect();
    }, delay);
  };

  const disconnect = () => {
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
    }

    if (socket) {
      socket.disconnect();
      setSocket(null);
    }

    setConnected(false);
    setConnecting(false);
    setError(null);
    reconnectCount.current = 0;
  };

  const emit = (event: string, data?: any) => {
    if (socket?.connected) {
      socket.emit(event, data);
    } else {
      console.warn(`Cannot emit event "${event}" - socket not connected`);
    }
  };

  const on = (event: string, handler: (...args: any[]) => void) => {
    if (socket) {
      socket.on(event, handler);
    }
  };

  const off = (event: string, handler?: (...args: any[]) => void) => {
    if (socket) {
      if (handler) {
        socket.off(event, handler);
      } else {
        socket.off(event);
      }
    }
  };

  // Auto-connect on mount if enabled
  useEffect(() => {
    if (autoConnect && authService.isAuthenticated()) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [autoConnect]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
      disconnect();
    };
  }, []);

  return {
    socket,
    connected,
    connecting,
    error,
    connect,
    disconnect,
    emit,
    on,
    off
  };
}

export default useWebSocket;