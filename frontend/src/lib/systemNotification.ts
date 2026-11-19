'use client';

/**
 * Utility for Cross-Platform Native System & Push Notifications
 * Supports Android Chrome, Desktop Chrome, Edge, and iOS Safari PWA
 */

export const initSystemNotifications = async () => {
  if (typeof window === 'undefined') return;

  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('/sw.js');
    } catch (err) {
      console.warn('Service Worker registration skipped/failed:', err);
    }
  }
};

export const getNotificationPermission = (): NotificationPermission => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  return Notification.permission;
};

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  try {
    let perm: NotificationPermission;
    const req = Notification.requestPermission();
    if (req && typeof (req as any).then === 'function') {
      perm = await req;
    } else {
      perm = await new Promise<NotificationPermission>((resolve) => {
        Notification.requestPermission((result) => resolve(result));
      });
    }

    if (perm === 'granted') {
      await initSystemNotifications();
      return true;
    }
    return false;
  } catch (err) {
    console.warn('requestNotificationPermission error:', err);
    return false;
  }
};

export const sendSystemNotification = async (
  title: string,
  options: {
    body?: string;
    url?: string;
    icon?: string;
    badge?: string;
  } = {}
) => {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const notifOptions: NotificationOptions = {
    body: options.body || '',
    icon: options.icon || '/icon.svg',
    badge: options.badge || '/icon.svg',
    data: {
      url: options.url || '/',
    },
    // Vibration pattern for mobile phones (buzz-pause-buzz)
    vibrate: [200, 100, 200],
    tag: `pantau-notif-${Date.now()}`,
    // Re-notify so sound/vibrate triggers even if previous notification still lingering
    renotify: true,
  } as any;

  // 1. Primary method: Service Worker showNotification (Mandatory for Android Chrome)
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.ready;
      if (registration && typeof registration.showNotification === 'function') {
        return await registration.showNotification(title, notifOptions);
      }
    } catch {
      // Fallback to desktop window.Notification
    }
  }

  // 2. Desktop Fallback: Window Notification API
  try {
    const notif = new Notification(title, notifOptions);
    if (options.url) {
      notif.onclick = () => {
        window.focus();
        window.location.href = options.url!;
      };
    }
  } catch {
    // Notification couldn't be spawned
  }
};
