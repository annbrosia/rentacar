import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

import { auth } from "./auth";

// SSDF [PO.3]: centralize http policy (auth, retry) in one place for consistency
// SSDF [PW.1]: access token is short-lived; refresh is httpOnly cookie managed by the browser

export const api = axios.create({
  baseURL: "/api",
  // SSDF [PW.4]: do not blindly enable withCredentials globally; restirct to endpoints that need cookies
});

// SSDF [PW.4]: output encoding / header sanity - attach Authorization only when token exists
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (auth.token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

// SSDF [PW.1]: single-flight refresh to avoid token stampede; queue pending requests during refresh
let isRefreshing = false;
let queueRequests: Array<(token: string | null) => void> = [];

function flushQueue(token: string | null) {
  queueRequests.forEach((cb) => cb(token));
  queueRequests = [];
}

// SSDF [PW.1]: on 401, try one refresh using httpOnly refresh cookie, then retry once
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config;

    if (
      !error.response ||
      error.response.status !== 401 ||
      (original as any)?._retry
    ) {
      return Promise.reject(error);
    }
    (original as any)._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        queueRequests.push((token) => {
          if (!token) {
            return reject(error);
          }
          original!.headers = original!.headers ?? {};
          (original!.headers as any).Authorization = `Bearer ${token}`;
          resolve(api(original!));
        });
      });
    }

    isRefreshing = true;

    try {
      // SSDF [PS.2]: send credentials only where strictly needed (refresh endpoint)
      const base = "/api";
      const { data } = await axios.post<{
        accessToken: string;
        expiresInSeconds: number;
      }>(`${base}/auth/refresh`, {}, { withCredentials: true });

      auth.token = data.accessToken;
      flushQueue(data.accessToken);

      original!.headers = original!.headers ?? {};
      (original!.headers as any).Authorization = `Bearer ${data.accessToken}`;
      return api(original!);
    } catch (e) {
      // SSDF [RV.1]: fail closed - clear token on refresh failure so UI can re-auth
      auth.token = null;
      flushQueue(null);
      return Promise.reject(e);
    } finally {
      isRefreshing = false;
    }
  }
);
