import {NativeModules} from 'react-native';

interface SettingsBridgeType {
  saveSyncInterval(seconds: number): void;
  getSyncInterval(): Promise<number>;
}

const {SettingsBridge} = NativeModules as {SettingsBridge?: SettingsBridgeType};

export function saveSyncInterval(seconds: number): void {
  SettingsBridge?.saveSyncInterval?.(seconds);
}

export async function getSyncInterval(): Promise<number> {
  if (!SettingsBridge?.getSyncInterval) return 300;
  try {
    const value = await SettingsBridge.getSyncInterval();
    return typeof value === 'number' ? value : 300;
  } catch (e) {
    return 300;
  }
}
