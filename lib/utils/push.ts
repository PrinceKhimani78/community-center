export interface PushSubscribeResult {
  ok: boolean;
  permission: NotificationPermission | "unsupported";
  message: string;
}

export async function subscribeToPushNotifications(): Promise<PushSubscribeResult> {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    !("serviceWorker" in navigator)
  ) {
    return {
      ok: false,
      permission: "unsupported",
      message: "Push notifications are not supported on this browser.",
    };
  }

  const perm = await Notification.requestPermission();
  if (perm !== "granted") {
    return {
      ok: false,
      permission: perm,
      message: "Notification permission was not granted.",
    };
  }

  const reg = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;

  const keyRes = await fetch("/api/push/vapid-public-key", { cache: "no-store" });
  const keyData = await keyRes.json().catch(() => null);
  if (!keyRes.ok || !keyData?.publicKey) {
    throw new Error("Could not fetch push key from server.");
  }

  const padding = "=".repeat((4 - (keyData.publicKey.length % 4)) % 4);
  const base64 = (keyData.publicKey + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const appServerKey = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    appServerKey[i] = rawData.charCodeAt(i);
  }

  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: appServerKey,
  });

  const subRes = await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: sub.toJSON() }),
  });

  if (!subRes.ok) {
    throw new Error("Could not register push subscription.");
  }

  return {
    ok: true,
    permission: "granted",
    message: "Push notifications enabled on this device!",
  };
}

export async function ensurePushSubscribedSilently(): Promise<void> {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    !("serviceWorker" in navigator) ||
    Notification.permission !== "granted"
  ) {
    return;
  }
  try {
    const reg = await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const keyRes = await fetch("/api/push/vapid-public-key", { cache: "no-store" });
      const keyData = await keyRes.json().catch(() => null);
      if (!keyRes.ok || !keyData?.publicKey) return;
      const padding = "=".repeat((4 - (keyData.publicKey.length % 4)) % 4);
      const base64 = (keyData.publicKey + padding).replace(/-/g, "+").replace(/_/g, "/");
      const rawData = window.atob(base64);
      const appServerKey = new Uint8Array(rawData.length);
      for (let i = 0; i < rawData.length; ++i) {
        appServerKey[i] = rawData.charCodeAt(i);
      }
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: appServerKey,
      });
    }
    await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscription: sub.toJSON() }),
    });
  } catch {
    // Non-blocking background sync
  }
}
