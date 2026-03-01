type SSEClient = {
  id: string;
  controller: ReadableStreamDefaultController;
  channelId?: string;
};

class SSEManager {
  private clients: Map<string, SSEClient> = new Map();

  addClient(client: SSEClient) {
    this.clients.set(client.id, client);
  }

  removeClient(id: string) {
    this.clients.delete(id);
  }

  broadcast(channelId: string, event: string, data: unknown) {
    const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    const encoder = new TextEncoder();

    for (const client of this.clients.values()) {
      if (!client.channelId || client.channelId === channelId) {
        try {
          client.controller.enqueue(encoder.encode(message));
        } catch {
          this.removeClient(client.id);
        }
      }
    }
  }

  broadcastAll(event: string, data: unknown) {
    const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    const encoder = new TextEncoder();

    for (const client of this.clients.values()) {
      try {
        client.controller.enqueue(encoder.encode(message));
      } catch {
        this.removeClient(client.id);
      }
    }
  }
}

const globalForSSE = globalThis as unknown as { sseManager: SSEManager };
export const sseManager = globalForSSE.sseManager || new SSEManager();
if (process.env.NODE_ENV !== "production") globalForSSE.sseManager = sseManager;
