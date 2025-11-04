import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";

interface Room {
  id: string;
  participants: Map<string, WebSocket>;
}

const rooms = new Map<string, Room>();

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for WebRTC signaling
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    let currentRoomId: string | null = null;
    let currentUserId: string | null = null;

    ws.on('message', (data: string) => {
      try {
        const message = JSON.parse(data.toString());

        switch (message.type) {
          case 'join-room':
            currentRoomId = message.roomId;
            currentUserId = message.userId;

            if (!currentRoomId || !currentUserId) {
              console.error('Missing roomId or userId in join-room message');
              break;
            }

            // Create room if it doesn't exist
            if (!rooms.has(currentRoomId)) {
              rooms.set(currentRoomId, {
                id: currentRoomId,
                participants: new Map(),
              });
            }

            const room = rooms.get(currentRoomId)!;
            room.participants.set(currentUserId, ws);

            // Notify all other participants in the room that a new user joined
            room.participants.forEach((participantWs, participantId) => {
              if (participantId !== currentUserId && participantWs.readyState === WebSocket.OPEN) {
                participantWs.send(JSON.stringify({
                  type: 'user-joined',
                  roomId: currentRoomId,
                  userId: currentUserId,
                }));
              }
            });

            // Send room-created confirmation to the joining user
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({
                type: 'room-created',
                roomId: currentRoomId,
              }));
            }
            break;

          case 'offer':
          case 'answer':
          case 'ice-candidate':
            // Forward signaling messages to all other participants in the room
            if (currentRoomId && rooms.has(currentRoomId)) {
              const room = rooms.get(currentRoomId)!;
              room.participants.forEach((participantWs, participantId) => {
                if (participantId !== currentUserId && participantWs.readyState === WebSocket.OPEN) {
                  participantWs.send(JSON.stringify(message));
                }
              });
            }
            break;
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      // Remove user from room when they disconnect
      if (currentRoomId && currentUserId && rooms.has(currentRoomId)) {
        const room = rooms.get(currentRoomId)!;
        room.participants.delete(currentUserId);

        // Notify other participants that user left
        room.participants.forEach((participantWs) => {
          if (participantWs.readyState === WebSocket.OPEN) {
            participantWs.send(JSON.stringify({
              type: 'user-left',
              roomId: currentRoomId,
              userId: currentUserId,
            }));
          }
        });

        // Clean up empty rooms
        if (room.participants.size === 0) {
          rooms.delete(currentRoomId);
        }
      }
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  return httpServer;
}
