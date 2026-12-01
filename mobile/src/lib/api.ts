import axios from "axios";
import Constants from "expo-constants";
import { File as ExpoFile } from "expo-file-system";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const TOKEN_KEY = "brandio_auth_token";

function getExpoDevHostIp(): string | null {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any)?.manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any)?.manifest?.debuggerHost ||
    null;
  if (!hostUri || typeof hostUri !== "string") return null;
  const host = hostUri.split(":")[0]?.trim();
  if (!host || host === "localhost" || host === "127.0.0.1") return null;
  return host;
}

function resolveApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "");
  const isEnvLocalhost =
    Boolean(fromEnv) && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(fromEnv!);

  if (fromEnv && (!isEnvLocalhost || Platform.OS === "web")) {
    return fromEnv;
  }

  const devHost = Platform.OS !== "web" ? getExpoDevHostIp() : null;
  if (devHost) {
    const portMatch = fromEnv?.match(/:(\d+)$/);
    const port = portMatch ? portMatch[1] : "5000";
    return `http://${devHost}:${port}`;
  }

  const extra = Constants.expoConfig?.extra?.apiBaseUrl;
  if (extra && typeof extra === "string" && !extra.includes("localhost")) {
    return extra.replace(/\/+$/, "");
  }
  if (!__DEV__) return "https://api.brandio.space";
  if (Platform.OS === "android") return "http://10.0.2.2:5000";
  return "http://localhost:5000";
}

export const API_BASE_URL = resolveApiBaseUrl();

let memoryToken: string | null = null;

export async function getAuthToken(): Promise<string | null> {
  if (memoryToken) return memoryToken;
  try {
    memoryToken = await SecureStore.getItemAsync(TOKEN_KEY);
    return memoryToken;
  } catch {
    return null;
  }
}

export async function setAuthToken(token: string | null): Promise<void> {
  memoryToken = token;
  try {
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  } catch {
    // ignore secure store error in unsupported environments
  }
}

export async function clearAuthToken(): Promise<void> {
  await setAuthToken(null);
}

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 20000
});

api.interceptors.request.use(async (config) => {
  const token = await getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else if (config.headers?.Authorization) {
    delete config.headers.Authorization;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error?.response && (error?.code === "ERR_NETWORK" || error?.message === "Network Error")) {
      error.message = `Cannot reach Brandio API at ${API_BASE_URL}. Ensure the backend is running on port 5000 and your device is on the same Wi-Fi.`;
    }
    return Promise.reject(error);
  }
);

/* AUTH & PROFILE */
export const loginUser = async (email: string, password: string) =>
  (await api.post("/auth/login", { email, password })).data;

export const registerUser = async (payload: {
  username: string;
  email: string;
  password: string;
  country: string;
}) => (await api.post("/auth/register", payload)).data;

export const requestPasswordReset = async (email: string) =>
  (await api.post("/auth/forgot-password", { email })).data;

export const resetPasswordWithOtp = async (payload: {
  email: string;
  otp: string;
  newPassword: string;
}) =>
  (
    await api.post("/auth/reset-password", {
      email: payload.email,
      otp: payload.otp,
      password: payload.newPassword,
      newPassword: payload.newPassword
    })
  ).data;

export const logoutUser = async () =>
  (await api.post("/auth/logout")).data;

export const fetchMe = async () => (await api.get("/profile/me")).data;
export const updateProfile = async (username: string) =>
  (await api.put("/profile/update", { username })).data;
export const updatePublicSlug = async (public_slug: string) =>
  (await api.put("/profile/public-slug", { public_slug })).data;
export const updateSocialLinks = async (social_links: Record<string, string>) =>
  (await api.put("/profile/socials", { social_links })).data;
export const deleteAccount = async () =>
  (await api.delete("/profile/account")).data;

/* PAYMENTS */
export const createUpgradeSession = async (planType: string) =>
  (await api.post("/payments/upgrade", { planType, platform: "mobile" })).data;

export const confirmDodoPayment = async (payload: {
  planType?: string;
  sessionId?: string;
  paymentId?: string;
}) => (await api.post("/payments/confirm", payload)).data;

export const getDodoSessionStatus = async (sessionId: string, planType?: string) =>
  (await api.get(`/payments/status/${encodeURIComponent(sessionId)}`, { params: planType ? { plan: planType } : {} })).data;

export const updateAutoRenew = async (autoRenew: boolean) =>
  (await api.patch("/payments/subscription/auto-renew", { autoRenew })).data;

export const fetchPaymentHistory = async () =>
  (await api.get("/payments/history")).data;

export const cancelSubscription = async (reason?: string) =>
  (await api.post("/payments/subscription/cancel", { reason })).data;

/* DEALS */
export const fetchDeals = async (filter?: string) =>
  (await api.get("/deals", { params: filter && filter !== "all" ? { filter } : {} })).data;
export const fetchDeal = async (dealId: string) =>
  (await api.get(`/deals/${dealId}`)).data;
export const createDeal = async (payload: any) =>
  (await api.post("/deals", payload)).data;
export const updateDeal = async (dealId: string, payload: any) =>
  (await api.put(`/deals/${dealId}`, payload)).data;
export const deleteDeal = async (dealId: string) =>
  (await api.delete(`/deals/${dealId}`)).data;

/* DELIVERABLES */
export const fetchDeliverables = async (filter?: string) =>
  (await api.get("/deliverables", { params: filter && filter !== "all" ? { filter } : {} })).data;
export const fetchDealDeliverables = async (dealId: string) =>
  (await api.get(`/deliverables/deal/${dealId}`)).data;
export const createDeliverable = async (dealId: string, payload: any) =>
  (await api.post(`/deliverables/deal/${dealId}`, payload)).data;
export const updateDeliverable = async (deliverableId: string, payload: any) =>
  (await api.put(`/deliverables/${deliverableId}`, payload)).data;
export const deleteDeliverable = async (deliverableId: string) =>
  (await api.delete(`/deliverables/${deliverableId}`)).data;

/* CONTRACTS */
export const fetchContracts = async (filter?: string) =>
  (await api.get("/contracts", { params: filter && filter !== "all" ? { filter } : {} })).data;
export const fetchDealContract = async (dealId: string) =>
  (await api.get(`/contracts/deal/${dealId}`)).data;
export const attachContract = async (dealId: string, payload: any) =>
  (await api.post(`/contracts/deal/${dealId}`, payload)).data;
export const updateContract = async (contractId: string, payload: any) =>
  (await api.put(`/contracts/${contractId}`, payload)).data;
export const deleteContract = async (contractId: string) =>
  (await api.delete(`/contracts/${contractId}`)).data;
export const setContractStatus = async (contractId: string, status: string) =>
  (await api.patch(`/contracts/${contractId}/status`, { status })).data;
export const setContractSignature = async (contractId: string, signature_status: string) =>
  (await api.patch(`/contracts/${contractId}/signature`, { signature_status })).data;

/* MONEY, ANALYTICS, ROI, INTELLIGENCE, BRANDS, RATES */
export const fetchMoneyCockpit = async (currency?: string) =>
  (await api.get("/money", { params: currency ? { currency } : {} })).data;
export const updateMoneySettings = async (payload: any) =>
  (await api.put("/money/settings", payload)).data;

export const fetchAnalytics = async (currency?: string) =>
  (await api.get("/analytics", { params: currency ? { currency } : {} })).data;

export const fetchRoi = async (currency?: string) =>
  (await api.get("/roi", { params: currency ? { currency } : {} })).data;

export const fetchIntelligence = async (currency?: string) =>
  (await api.get("/intelligence", { params: currency ? { currency } : {} })).data;
export const fetchAiBrief = async () =>
  (await api.get("/intelligence/brief")).data;

export const fetchBrandRelationships = async () =>
  (await api.get("/brands")).data;

export const calculateRateQuote = async (payload: any) =>
  (await api.post("/rate/calculate", payload)).data;
export const saveRateQuote = async (payload: any) =>
  (await api.post("/rate/quotes", payload)).data;
export const fetchRateQuotes = async () =>
  (await api.get("/rate/quotes")).data;

/* DEAL ANALYZER */
export const analyzeDealTerms = async (text: string) =>
  (await api.post("/deal-analyzer/analyze", { text })).data;

export const extractDealAnalyzerFile = async (file: {
  uri: string;
  name: string;
  mimeType?: string;
}) => {
  const formData = new FormData();
  formData.append("file", {
    uri: file.uri,
    name: file.name || "contract.pdf",
    type: file.mimeType || "application/pdf"
  } as any);
  const res = await api.post("/deal-analyzer/extract-file", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return res.data;
};

/* INBOUND & MEDIA KIT & PORTFOLIO */
export const fetchInboundInquiries = async (filter?: string) =>
  (await api.get("/inbound", { params: filter && filter !== "all" ? { filter } : {} })).data;
export const updateInboundInquiry = async (inquiryId: string, payload: any) =>
  (await api.patch(`/inbound/${inquiryId}`, payload)).data;

export const fetchMediaKit = async () => (await api.get("/media-kit")).data;
export const updateMediaKit = async (payload: any) =>
  (await api.put("/media-kit", payload)).data;

export const fetchPortfolio = async () => (await api.get("/portfolio")).data;
export const fetchPortfolioCandidates = async () =>
  (await api.get("/portfolio/candidates")).data;
export const createPortfolioItem = async (payload: any) =>
  (await api.post("/portfolio", payload)).data;
export const updatePortfolioItem = async (itemId: string, payload: any) =>
  (await api.put(`/portfolio/${itemId}`, payload)).data;
export const deletePortfolioItem = async (itemId: string) =>
  (await api.delete(`/portfolio/${itemId}`)).data;
export const togglePortfolioVisibility = async (itemId: string, is_public: boolean) =>
  (await api.patch(`/portfolio/${itemId}/visibility`, { is_public })).data;
export const togglePortfolioFeatured = async (itemId: string, is_featured: boolean) =>
  (await api.patch(`/portfolio/${itemId}/featured`, { is_featured })).data;

/* NOTIFICATIONS & PUSH */
export const fetchNotifications = async (params?: any) =>
  (await api.get("/notifications", { params })).data;
export const fetchNotificationUnreadCount = async () =>
  (await api.get("/notifications/unread-count")).data;
export const markNotificationRead = async (id: string) =>
  (await api.patch(`/notifications/${id}/read`)).data;
export const markAllNotificationsRead = async () =>
  (await api.patch("/notifications/read-all")).data;
export const registerPushToken = async (payload: {
  token: string;
  platform: string;
  deviceName?: string | null;
}) => (await api.post("/notifications/push-token", payload)).data;
export const unregisterPushToken = async (token: string) =>
  (await api.delete("/notifications/push-token", { data: { token } })).data;

/* MEDIA UPLOADS (Expo SDK 58 safe base64 data URI upload to Cloudinary) */
async function uploadToStorage(
  sig: {
    cloudName: string;
    apiKey: string;
    timestamp: string | number;
    signature: string;
    folder?: string;
    transformation?: string;
  },
  file: { uri: string; name?: string; mimeType?: string; base64?: string },
  resourceType: "image" | "auto" = "image"
): Promise<string> {
  const mime = file.mimeType || (resourceType === "image" ? "image/jpeg" : "application/pdf");
  let b64 = file.base64 || "";
  if (!b64 && file.uri) {
    try {
      b64 = await new ExpoFile(file.uri).base64();
    } catch {
      b64 = "";
    }
  }

  const formData = new FormData();
  if (b64) {
    formData.append("file", `data:${mime};base64,${b64}`);
  } else {
    formData.append("file", {
      uri: file.uri,
      name: file.name || `upload-${Date.now()}.${resourceType === "image" ? "jpg" : "pdf"}`,
      type: mime
    } as any);
  }
  formData.append("api_key", String(sig.apiKey));
  formData.append("timestamp", String(sig.timestamp));
  formData.append("signature", String(sig.signature));
  if (sig.folder) formData.append("folder", sig.folder);
  if (sig.transformation) formData.append("transformation", sig.transformation);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${sig.cloudName}/${resourceType}/upload`,
    { method: "POST", body: formData }
  );
  const data = await response.json();
  if (!data?.secure_url) {
    throw new Error(data?.error?.message || "Media upload failed");
  }
  return data.secure_url;
}

export const uploadProfilePhoto = async (file: { uri: string; name?: string; mimeType?: string; base64?: string }) => {
  const sig = (await api.get("/profile/photo/upload-signature")).data;
  const url = await uploadToStorage(sig, file, "image");
  await api.post("/profile/photo", { url });
  return url;
};

export const uploadDealImage = async (
  dealId: string,
  file: { uri: string; name?: string; mimeType?: string }
) => {
  const sig = (await api.get(`/deals/${dealId}/upload-signature`)).data;
  const url = await uploadToStorage(sig, file, "image");
  return (await api.post(`/deals/${dealId}/add-image`, { imageUrl: url })).data;
};

export const uploadPortfolioThumbnail = async (file: { uri: string; name?: string; mimeType?: string }) => {
  const sig = (await api.get("/portfolio/upload-signature")).data;
  return uploadToStorage(sig, file, "image");
};

export const uploadContractFile = async (file: { uri: string; name?: string; mimeType?: string }) => {
  const sig = (await api.get("/contracts/upload-signature")).data;
  const url = await uploadToStorage(sig, file, "auto");
  return { url, name: file.name || "contract-document" };
};

export default api;
