// Storage interface for the video calling application
// Currently, this app doesn't require persistent user data
// All room/participant state is managed in-memory in routes.ts via WebSocket

export interface IStorage {
  // Add storage methods here if needed in the future
}

export class MemStorage implements IStorage {
  constructor() {
    // No storage needed for current implementation
  }
}

export const storage = new MemStorage();
