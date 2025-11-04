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
    console.log('🔌 New WebSocket connection');
    let currentRoomId: string | null = null;
    let currentUserId: string | null = null;

    ws.on('message', (data: string) => {
      try {
        const message = JSON.parse(data.toString());
        console.log('📥 Server received message:', message.type, 'from user:', message.userId);

        switch (message.type) {
          case 'join-room':
            currentRoomId = message.roomId;
            currentUserId = message.userId;

            if (!currentRoomId || !currentUserId) {
              console.error('❌ Missing roomId or userId in join-room message');
              break;
            }

            // Create room if it doesn't exist
            if (!rooms.has(currentRoomId)) {
              console.log('🏠 Creating new room:', currentRoomId);
              rooms.set(currentRoomId, {
                id: currentRoomId,
                participants: new Map(),
              });
            }

            const room = rooms.get(currentRoomId)!;
            room.participants.set(currentUserId, ws);
            console.log('👥 Room', currentRoomId, 'now has', room.participants.size, 'participants');

            // Notify all other participants in the room that a new user joined
            let notifiedCount = 0;
            room.participants.forEach((participantWs, participantId) => {
              if (participantId !== currentUserId && participantWs.readyState === WebSocket.OPEN) {
                console.log('📤 Notifying participant', participantId, 'about new user', currentUserId);
                participantWs.send(JSON.stringify({
                  type: 'user-joined',
                  roomId: currentRoomId,
                  userId: currentUserId,
                }));
                notifiedCount++;
              }
            });
            console.log('✅ Notified', notifiedCount, 'participants about new user');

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
              let forwardedCount = 0;
              room.participants.forEach((participantWs, participantId) => {
                if (participantId !== currentUserId && participantWs.readyState === WebSocket.OPEN) {
                  console.log('📤 Forwarding', message.type, 'from', currentUserId, 'to', participantId);
                  participantWs.send(JSON.stringify(message));
                  forwardedCount++;
                }
              });
              console.log('✅ Forwarded', message.type, 'to', forwardedCount, 'participants');
            } else {
              console.log('⚠️ Cannot forward', message.type, '- room not found or user not in room');
            }
            break;
        }
      } catch (error) {
        console.error('❌ Error processing WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log('🔌 WebSocket connection closed for user:', currentUserId);
      // Remove user from room when they disconnect
      if (currentRoomId && currentUserId && rooms.has(currentRoomId)) {
        const room = rooms.get(currentRoomId)!;
        room.participants.delete(currentUserId);
        console.log('👥 Room', currentRoomId, 'now has', room.participants.size, 'participants');

        // Notify other participants that user left
        room.participants.forEach((participantWs) => {
          if (participantWs.readyState === WebSocket.OPEN) {
            console.log('📤 Notifying participant about user', currentUserId, 'leaving');
            participantWs.send(JSON.stringify({
              type: 'user-left',
              roomId: currentRoomId,
              userId: currentUserId,
            }));
          }
        });

        // Clean up empty rooms
        if (room.participants.size === 0) {
          console.log('🗑️ Deleting empty room:', currentRoomId);
          rooms.delete(currentRoomId);
        }
      }
    });

    ws.on('error', (error) => {
      console.error('❌ WebSocket error:', error);
    });
  });

  return httpServer;
}
