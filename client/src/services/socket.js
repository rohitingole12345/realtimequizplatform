import { io } from "socket.io-client";
import { getApiBaseUrl } from "./api";

export function createSocket(token) {
  return io(getApiBaseUrl(), {
    autoConnect: true,
    auth: {
      token
    }
  });
}

export function emitWithAck(socket, event, payload = {}) {
  return new Promise((resolve, reject) => {
    socket.emit(event, payload, (response) => {
      if (!response?.ok) {
        reject(new Error(response?.message || "Socket action failed."));
        return;
      }

      resolve(response);
    });
  });
}
