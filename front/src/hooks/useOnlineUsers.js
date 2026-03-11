import { useEffect, useState } from "react";
import { io } from "socket.io-client";

let socket;

export function initSocket() {
  if (!socket) {
    const envSocket = import.meta.env.VITE_SOCKET_URL;
    let url = envSocket || import.meta.env.VITE_API_URL || window.location.origin;

    // If VITE_API_URL includes a trailing /api, strip it to reach the socket host
    if (!envSocket && import.meta.env.VITE_API_URL && import.meta.env.VITE_API_URL.endsWith("/api")) {
      url = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");
    }

    socket = io(url, { transports: ["websocket"] });
  }
  return socket;
}

export default function useOnlineUsers(currentUserId) {
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  useEffect(() => {
    const s = initSocket();

    const handleOnlineUsers = (arr) => {
      setOnlineUsers(new Set((arr || []).map((id) => id && id.toString())));
    };

    const handleUserStatusChanged = ({ userId, isOnline }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        if (!userId) return next;
        if (isOnline) next.add(userId.toString());
        else next.delete(userId.toString());
        return next;
      });
    };

    s.on("onlineUsers", handleOnlineUsers);
    s.on("userStatusChanged", handleUserStatusChanged);

    // if caller provided current user id, emit online and ensure we emit offline on unload
    if (currentUserId) {
      s.emit("userOnline", currentUserId);
      const onBeforeUnload = () => {
        s.emit("userOffline", currentUserId);
      };
      window.addEventListener("beforeunload", onBeforeUnload);

      return () => {
        window.removeEventListener("beforeunload", onBeforeUnload);
        s.emit("userOffline", currentUserId);
        s.off("onlineUsers", handleOnlineUsers);
        s.off("userStatusChanged", handleUserStatusChanged);
      };
    }

    return () => {
      s.off("onlineUsers", handleOnlineUsers);
      s.off("userStatusChanged", handleUserStatusChanged);
    };
  }, [currentUserId]);

  return { onlineUsers, socket };
}
