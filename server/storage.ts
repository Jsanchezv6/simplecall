
export interface IStorage {
  // Add storage methods here if needed in the future
}

export class MemStorage implements IStorage {
  constructor() {
    // No storage needed for current implementation
  }
}

export const storage = new MemStorage();
