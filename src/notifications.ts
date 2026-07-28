import notifee, {AndroidChannel, AndroidImportance, TimestampTrigger} from '@notifee/react-native';

const CHANNEL_ID = 'iias-default';

export async function initNotifications() {
  await notifee.createChannel({
    id: CHANNEL_ID,
    name: 'IIAS デフォルト',
    importance: AndroidImportance.DEFAULT,
    sound: 'default',
  } as AndroidChannel);
}

export async function requestNotificationPermission() {
  return notifee.requestPermission();
}

export async function showNotification(title: string, body: string) {
  await notifee.displayNotification({
    title,
    body,
    android: {
      channelId: CHANNEL_ID,
      smallIcon: 'ic_launcher',
      pressAction: {id: 'default'},
    },
  });
}

export async function scheduleReminder(title: string, body: string, delayMinutes: number) {
  const date = new Date(Date.now() + delayMinutes * 60 * 1000);
  const trigger: TimestampTrigger = {
    type: 0,
    timestamp: date.getTime(),
  };
  await notifee.createTriggerNotification(
    {
      title,
      body,
      android: {
        channelId: CHANNEL_ID,
        smallIcon: 'ic_launcher',
      },
    },
    trigger,
  );
}

export async function cancelAllNotifications() {
  await notifee.cancelAllNotifications();
}
