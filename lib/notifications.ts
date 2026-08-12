// Browser & Ubuntu System Notification Manager

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    console.warn('Este navegador não suporta Notificações de Desktop.');
    return 'denied';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  return await Notification.requestPermission();
}

export function sendDesktopNotification(
  title: string,
  message: string,
  options?: {
    icon?: string;
    tag?: string;
    onClick?: () => void;
  }
): Notification | null {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    console.warn('Permissão de Notificação não concedida.');
    return null;
  }

  try {
    const notification = new Notification(title, {
      body: message,
      icon: options?.icon || '/ubuntu-alarm-icon.png',
      tag: options?.tag || 'ubuntu-alarm-trigger',
      requireInteraction: true, // Keep notification on desktop until user interacts on Ubuntu
      silent: false,
    });

    if (options?.onClick) {
      notification.onclick = () => {
        window.focus();
        options.onClick?.();
        notification.close();
      };
    }

    return notification;
  } catch (err) {
    console.error('Erro ao enviar notificação no desktop:', err);
    return null;
  }
}
