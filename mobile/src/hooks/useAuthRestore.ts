import { useEffect, useState } from "react";

import { getMe } from "../api/client";
import { clearAccessToken, restoreAccessToken } from "../api/session";

type InitialRoute = "Auth" | "Home";

export async function resolveInitialRoute(): Promise<InitialRoute> {
  const token = await restoreAccessToken();
  if (token) {
    try {
      await getMe(token);
      return "Home";
    } catch {
      clearAccessToken();
    }
  }
  return "Auth";
}

export function useAuthRestore(): { isReady: boolean; initialRoute: InitialRoute } {
  const [isReady, setIsReady] = useState(false);
  const [initialRoute, setInitialRoute] = useState<InitialRoute>("Auth");

  useEffect(() => {
    resolveInitialRoute().then((route) => {
      setInitialRoute(route);
      setIsReady(true);
    });
  }, []);

  return { isReady, initialRoute };
}
