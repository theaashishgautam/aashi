import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { PushNotifications } from '@capacitor/push-notifications';
import { ReminderSchedule } from '../types';

export type RuntimePlatform = 'electron-windows' | 'capacitor-android' | 'web';

export function detectRuntimePlatform(): RuntimePlatform {
  if (typeof window !== 'undefined' && window.aashiDesktop?.isElectron) {
    return 'electron-windows';
  }
  if (Capacitor.isNativePlatform()) {
    return 'capacitor-android';
  }
  return 'web';
}

export async function requestNotificationPermission(): Promise<boolean> {
  const platform = detectRuntimePlatform();
  if (platform === 'electron-windows') {
    return true;
  }
  if (platform === 'capacitor-android') {
    try {
      const perm = await LocalNotifications.requestPermissions();
      return perm.display === 'granted';
    } catch {
      return false;
    }
  }
  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') return true;
    const result = await Notification.requestPermission();
    return result === 'granted';
  }
  return false;
}

export async function fireNativeNotification(title: string, body: string, tag?: string): Promise<boolean> {
  const platform = detectRuntimePlatform();

  if (platform === 'electron-windows' && window.aashiDesktop) {
    return window.aashiDesktop.sendNotification({ title, body, tag });
  }

  if (platform === 'capacitor-android') {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Math.floor(Date.now() % 2147483647),
            title,
            body,
            schedule: { at: new Date(Date.now() + 500) },
            smallIcon: 'ic_stat_icon_config_sample',
          },
        ],
      });
      return true;
    } catch {
      return false;
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') {
      new Notification(title, { body, icon: './aashi-icon.svg', tag });
      return true;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      new Notification(title, { body, icon: './aashi-icon.svg', tag });
      return true;
    }
  }
  return false;
}

export async function syncNativeSchedules(schedules: ReminderSchedule[]): Promise<void> {
  const platform = detectRuntimePlatform();

  if (platform === 'electron-windows' && window.aashiDesktop) {
    await window.aashiDesktop.syncSchedules(schedules);
    return;
  }

  if (platform === 'capacitor-android') {
    try {
      const pending = await LocalNotifications.getPending();
      if (pending.notifications.length > 0) {
        await LocalNotifications.cancel({ notifications: pending.notifications });
      }

      const notificationsToSchedule: Array<{
        id: number;
        title: string;
        body: string;
        schedule: { on: { weekday: number; hour: number; minute: number }; allowWhileIdle: boolean };
      }> = [];

      let nextId = 1000;
      for (const sched of schedules) {
        if (!sched.enabled) continue;
        const [hourStr, minStr] = sched.time.split(':');
        const hour = Number(hourStr);
        const minute = Number(minStr);
        if (Number.isNaN(hour) || Number.isNaN(minute)) continue;

        for (const day of sched.days) {
          // Capacitor weekday: 1 = Sunday ... 7 = Saturday
          notificationsToSchedule.push({
            id: nextId++,
            title: sched.title,
            body: sched.body,
            schedule: {
              on: {
                weekday: day + 1,
                hour,
                minute,
              },
              allowWhileIdle: true,
            },
          });
        }
      }

      if (notificationsToSchedule.length > 0) {
        await LocalNotifications.schedule({ notifications: notificationsToSchedule });
      }
    } catch {
      // Permission not yet granted or running without native bridge
    }
  }
}

export async function initAndroidPushNotifications(
  onToken: (token: string) => void
): Promise<void> {
  if (detectRuntimePlatform() !== 'capacitor-android') return;
  try {
    const perm = await PushNotifications.requestPermissions();
    if (perm.receive !== 'granted') return;
    await PushNotifications.register();
    PushNotifications.addListener('registration', (token) => {
      onToken(token.value);
    });
  } catch {
    // Firebase google-services.json not added yet
  }
}
