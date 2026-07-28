import {NativeEventEmitter} from 'react-native';
import {apiPost} from './api';

let lastUrl = '';
let timer: ReturnType<typeof setTimeout> | null = null;

export function listenBrowserHistory(floatingModule: any) {
  if (!floatingModule) return null;
  const emitter = new NativeEventEmitter(floatingModule);
  return emitter.addListener('onBrowserUrlChanged', (url: string) => {
    if (!url || url === lastUrl) return;
    lastUrl = url;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      apiPost('/archives', {
        archive_type: 'browser_history',
        title: url,
        url,
        source_data: {source: 'iias-android-accessibility'},
        recorded_at: new Date().toISOString(),
      }).catch(() => {});
    }, 500);
  });
}
