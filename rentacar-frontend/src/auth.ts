// SSDF [PS.2]: do not store secrets in code; the token here is rntime state only
// SSDF [PW.1]: prefere in-memory storage to reduce presistence/exfiltration risk

import axios from "axios";

let _accessToken: string | null = null;
let _initPromise: Promise<void> | null = null;
type Listener = (t: string | null) => void;
const listeners = new Set<Listener>();

export const auth = {
  get token() {
    return _accessToken;
  },
  set token(t: string | null) {
    _accessToken = t;
    listeners.forEach((l) => l(t));
  },
  subscribe(l: Listener): () => void {
    listeners.add(l);
    return () => listeners.delete(l);
  },

  async initialize() {
    if (_initPromise) {
      return _initPromise;
    }

    _initPromise = (async () => {
      try {
        const { data } = await axios.post(
          "/api/auth/refresh",
          {},
          { withCredentials: true }
        );
        auth.token = data.accessToken;
      } catch {
        auth.token = null;
      }
    })();
    return _initPromise;
  },
};
