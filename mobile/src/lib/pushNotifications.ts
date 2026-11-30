import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { registerPushToken, unregisterPushToken } from "./api";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true
  })
});

export async function registerForExpoPushNotifications(): Promise<string | null> {
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "Brandio Alerts",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 220, 120, 220],
        lightColor: "#E85D2A"
      });
    }

    if (!Device.isDevice) {
      return null;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== "granted") {
      return null;
    }

    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ||
      Constants?.easConfig?.projectId;

    const tokenRes = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync();

    const token = tokenRes?.data;
    if (!token) return null;

    await registerPushToken({
      token,
      platform: Platform.OS,
      deviceName: Device.modelName || Device.deviceName || null
    });

    return token;
  } catch {
    return null;
  }
}

export async function unregisterCurrentPushToken(token: string | null) {
  if (!token) return;
  try {
    await unregisterPushToken(token);
  } catch {
    // ignore cleanup error on logout
  }
}

export function routeFromNotificationData(data: any): { screen: string; params?: any } {
  const url = String(data?.actionUrl || data?.action_url || "");
  if (url.startsWith("/deals/") && url.split("/")[2]) {
    return { screen: "DealWorkspace", params: { dealId: url.split("/")[2] } };
  }
  if (url.includes("inbound")) return { screen: "Inbound" };
  if (url.includes("billing")) return { screen: "Billing" };
  if (url.includes("contracts")) return { screen: "Contracts" };
  if (url.includes("deliverables")) return { screen: "Deliverables" };
  if (url.includes("money")) return { screen: "Money" };
  if (url.includes("deals")) return { screen: "Deals" };
  return { screen: "Notifications" };
}
