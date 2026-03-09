import AsyncStorage from "@react-native-async-storage/async-storage";
import type { SyncAction, SyncActionType, SyncStatus } from "../types/sync";
import { apiService } from "./api";

const SYNC_QUEUE_KEY = "@trackgo/sync_queue";
const MAX_RETRIES = 5;

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

async function getQueue(): Promise<SyncAction[]> {
  const data = await AsyncStorage.getItem(SYNC_QUEUE_KEY);
  return data ? JSON.parse(data) : [];
}

async function saveQueue(queue: SyncAction[]): Promise<void> {
  await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
}

export const syncQueueService = {
  async enqueue(
    actionType: SyncActionType,
    payload: Record<string, unknown>
  ): Promise<SyncAction> {
    const action: SyncAction = {
      id: generateUUID(),
      actionType,
      payload,
      timestamp: Date.now(),
      status: "PENDING",
      retryCount: 0,
    };

    const queue = await getQueue();
    queue.push(action);
    await saveQueue(queue);
    return action;
  },

  async getAll(): Promise<SyncAction[]> {
    return getQueue();
  },

  async getPending(): Promise<SyncAction[]> {
    const queue = await getQueue();
    return queue.filter((a) => a.status === "PENDING" || a.status === "FAILED");
  },

  async updateStatus(id: string, status: SyncStatus): Promise<void> {
    const queue = await getQueue();
    const index = queue.findIndex((a) => a.id === id);
    if (index !== -1) {
      queue[index].status = status;
      if (status === "FAILED") {
        queue[index].retryCount++;
      }
      await saveQueue(queue);
    }
  },

  async remove(id: string): Promise<void> {
    const queue = await getQueue();
    await saveQueue(queue.filter((a) => a.id !== id));
  },

  async processQueue(): Promise<{
    processed: number;
    failed: number;
  }> {
    const pending = await this.getPending();
    let processed = 0;
    let failed = 0;

    // Process in chronological order
    const sorted = pending.sort((a, b) => a.timestamp - b.timestamp);

    for (const action of sorted) {
      if (action.retryCount >= MAX_RETRIES) {
        continue;
      }

      await this.updateStatus(action.id, "SYNCING");

      try {
        if (action.actionType === "VALIDATE_DELIVERY") {
          const { packageId, ...data } = action.payload as {
            packageId: string;
            [key: string]: unknown;
          };
          await apiService.updatePackage(packageId, data);
        } else if (action.actionType === "REPORT_INCIDENT") {
          const { packageId, ...data } = action.payload as {
            packageId: string;
            [key: string]: unknown;
          };
          await apiService.updatePackage(packageId, data);
        }

        await this.remove(action.id);
        processed++;
      } catch {
        await this.updateStatus(action.id, "FAILED");
        failed++;
      }
    }

    return { processed, failed };
  },

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(SYNC_QUEUE_KEY);
  },
};
