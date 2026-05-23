import { useEffect, useState } from "react";
import { auth } from "../auth";

export function useAuthToken() {
  const [token, setToken] = useState(auth.token);
  useEffect(() => auth.subscribe(setToken), []);
  return token;
}
