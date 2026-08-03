import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

export function useSocket() {
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    socketRef.current = io(import.meta.env.VITE_SOCKET_URL, {
      auth: { token },
    });
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  return socketRef;
}