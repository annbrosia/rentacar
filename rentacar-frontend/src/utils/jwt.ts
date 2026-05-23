export function isJwtExpired(token: string): boolean {
  try {
    const [, palyoadB64] = token.split(".");
    const json = JSON.parse(
      atob(palyoadB64.replace(/-/g, "+").replace(/_/g, "/"))
    );
    if (!json.exp) {
      return true;
    }
    const nowSec = Math.floor(Date.now() / 1000);
    return json.exp <= nowSec;
  } catch {
    return true; // treat malformed token as expired (fail closed) - SSDF [RV.1]
  }
}
