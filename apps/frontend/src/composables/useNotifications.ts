import { ref } from 'vue';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  duration?: number;
}

const notifications = ref<Notification[]>([]);

export function useNotifications() {
  const addNotification = (notif: Omit<Notification, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newNotif = { ...notif, id };
    notifications.value.push(newNotif);

    if (notif.duration !== 0) {
      setTimeout(() => {
        removeNotification(id);
      }, notif.duration || 5000);
    }
  };

  const removeNotification = (id: string) => {
    notifications.value = notifications.value.filter((n) => n.id !== id);
  };

  return {
    notifications,
    addNotification,
    removeNotification,
  };
}
