import { z } from "zod";

// WebRTC Signaling Messages
export const webrtcMessageSchema = z.object({
  type: z.enum(["offer", "answer", "ice-candidate", "join-room", "user-joined", "user-left", "room-created"]),
  roomId: z.string(),
  userId: z.string().optional(),
  offer: z.any().optional(),
  answer: z.any().optional(),
  candidate: z.any().optional(),
});

export type WebRTCMessage = z.infer<typeof webrtcMessageSchema>;

// Room and Participant Types
export interface Room {
  id: string;
  participants: Set<string>;
  createdAt: Date;
}

export interface Participant {
  id: string;
  roomId: string;
  ws?: any;
}
