import {NativeModules} from 'react-native';

interface UsageStatsBridgeType {
  isUsageAccessGranted(): Promise<boolean>;
  openUsageAccessSettings(): void;
  queryForegroundEvents(startTime: number, endTime: number): Promise<any[]>;
}

const {UsageStatsBridge} = NativeModules as {UsageStatsBridge?: UsageStatsBridgeType};

export function isUsageAccessGranted(): Promise<boolean> {
  if (!UsageStatsBridge?.isUsageAccessGranted) return Promise.resolve(false);
  return UsageStatsBridge.isUsageAccessGranted();
}

export function openUsageAccessSettings(): void {
  UsageStatsBridge?.openUsageAccessSettings?.();
}

export async function queryForegroundEvents(sinceMs: number = 60 * 60 * 1000): Promise<any[]> {
  if (!UsageStatsBridge?.queryForegroundEvents) return [];
  const now = Date.now();
  return UsageStatsBridge.queryForegroundEvents(now - sinceMs, now);
}
