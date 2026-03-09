export type SyncActionType = "VALIDATE_DELIVERY" | "REPORT_INCIDENT";

export type SyncStatus = "PENDING" | "SYNCING" | "FAILED";

export interface SyncAction {
  id: string;
  actionType: SyncActionType;
  payload: Record<string, unknown>;
  timestamp: number;
  status: SyncStatus;
  retryCount: number;
}

export type SyncState = "synced" | "pending" | "syncing" | "offline";
