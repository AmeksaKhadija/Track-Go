import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { SyncState } from "../types/sync";
import { syncQueueService } from "../services/syncQueue";
import { useOnlineStatus } from "../hooks/useOnlineStatus";

interface SyncContextType {
  syncState: SyncState;
  pendingCount: number;
  syncNow: () => Promise<void>;
}

const SyncContext = createContext<SyncContextType | undefined>(undefined);

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const isOnline = useOnlineStatus();
  const [syncState, setSyncState] = useState<SyncState>("synced");
  const [pendingCount, setPendingCount] = useState(0);
  const isSyncing = useRef(false);

  const refreshPendingCount = useCallback(async () => {
    const pending = await syncQueueService.getPending();
    setPendingCount(pending.length);

    if (pending.length === 0) {
      setSyncState(isOnline ? "synced" : "offline");
    } else if (!isOnline) {
      setSyncState("offline");
    } else {
      setSyncState("pending");
    }
  }, [isOnline]);

  const syncNow = useCallback(async () => {
    if (isSyncing.current || !isOnline) return;

    isSyncing.current = true;
    setSyncState("syncing");

    try {
      await syncQueueService.processQueue();
    } finally {
      isSyncing.current = false;
      await refreshPendingCount();
    }
  }, [isOnline, refreshPendingCount]);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline) {
      syncNow();
    } else {
      setSyncState("offline");
    }
  }, [isOnline, syncNow]);

  // Poll pending count periodically
  useEffect(() => {
    refreshPendingCount();
    const interval = setInterval(refreshPendingCount, 5000);
    return () => clearInterval(interval);
  }, [refreshPendingCount]);

  return (
    <SyncContext.Provider value={{ syncState, pendingCount, syncNow }}>
      {children}
    </SyncContext.Provider>
  );
}

export function useSync() {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error("useSync must be used within a SyncProvider");
  }
  return context;
}
