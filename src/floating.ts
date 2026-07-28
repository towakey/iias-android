import {NativeModules, NativeEventEmitter} from 'react-native';

const {FloatingModule} = NativeModules as {FloatingModule?: any};

export const floatingModule = FloatingModule;

export const floatingEmitter = FloatingModule
  ? new NativeEventEmitter(FloatingModule)
  : null;

export function startFloating(): void {
  FloatingModule?.startFloating();
}

export function stopFloating(): void {
  FloatingModule?.stopFloating();
}
