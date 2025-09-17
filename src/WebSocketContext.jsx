import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";

const WebSocketContext = createContext(null);

export const WebSocketProvider = ({ children }) => {
  const ws = useRef(null);
  const [messages, setMessages] = useState([]);
  const pendingSubscriptions = useRef([]);
  const accessToken = useSelector((state) => state.auth.tokens?.access);

  const generateUUID = () => `msg-${crypto.randomUUID()}`;

  useEffect(() => {
    if (!accessToken) {
      console.log("🔒 User not logged in, skipping WebSocket connection");
      return;
    }
    if (ws.current) return;

    ws.current = new WebSocket("wss://trgtest.devspection.com/ws/erp/updates/");

    ws.current.onopen = () => {
      console.log("✅ Connected to Django backend");

      // Send queued subscriptions
      pendingSubscriptions.current.forEach((fn) => fn());
      pendingSubscriptions.current = [];
    };

    ws.current.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        const payload =
          typeof message.data === "string"
            ? JSON.parse(message.data)
            : message.data;

        console.log(`💬 Received message from ${message.entity_type}:`, payload);

        setMessages((prev) => [
          ...(Array.isArray(prev) ? prev : []),
          {
            id: generateUUID(),
            entityType: message.entity_type,
            userId: message.user_id,
            data: payload,
          },
        ]);
      } catch (err) {
        console.error("❌ Failed to parse WebSocket message:", err);
      }
    };

    ws.current.onerror = (err) =>
      console.error("❌ WebSocket error:", err);

    ws.current.onclose = (event) => {
      console.log("⚠️ WebSocket closed", event.code, event.reason);
      ws.current = null;
    };

    return () => {
      if (ws.current) ws.current.close();
    };
  }, [accessToken]);

  const sendMessage = (data) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(data));
    } else {
      console.warn("WebSocket not connected yet");
    }
  };

  const subscribeUser = (entity_type, userId, requireUserId = true) => {
    if (requireUserId && !userId) {
      console.warn(`Subscription skipped: ${entity_type} requires userId`);
      return;
    }

    const payload = { type: "subscribe", entity_type };
    if (userId) payload.user_id = userId;

    const sendSubscription = () => {
      ws.current.send(JSON.stringify(payload));
      console.log("📡 Subscribed:", payload);
    };

    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      sendSubscription();
    } else {
      pendingSubscriptions.current.push(sendSubscription);
    }
  };

  return (
    <WebSocketContext.Provider value={{ messages, setMessages, sendMessage, subscribeUser }}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) throw new Error("useWebSocket must be used within WebSocketProvider");
  return context;
};
