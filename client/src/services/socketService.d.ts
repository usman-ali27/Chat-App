import type { Socket } from "socket.io-client";

export declare const initializeSocket: (userId: string) => Socket;
export declare const getSocket: () => Socket | undefined;
export declare const disconnectSocket: () => void;
