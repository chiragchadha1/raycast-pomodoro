import { useState, useCallback } from "react";
import {
  getSlackToken,
  authorizeSlack,
  isSlackAuthorized,
  disconnectSlack,
} from "../lib/oauth";
import {
  setSlackStatus,
  clearSlackStatus,
  enableDND,
  disableDND,
} from "../lib/slack";

interface UseSlackResult {
  isAuthorized: boolean;
  isLoading: boolean;
  authorize: () => Promise<void>;
  disconnect: () => Promise<void>;
  setStatus: (
    text: string,
    emoji: string,
    expirationMinutes: number,
  ) => Promise<void>;
  clearStatus: () => Promise<void>;
  enableDND: (minutes: number) => Promise<void>;
  disableDND: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export function useSlack(): UseSlackResult {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    setIsLoading(true);
    const authorized = await isSlackAuthorized();
    setIsAuthorized(authorized);
    setIsLoading(false);
  }, []);

  const authorize = useCallback(async () => {
    setIsLoading(true);
    try {
      await authorizeSlack();
      setIsAuthorized(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    await disconnectSlack();
    setIsAuthorized(false);
  }, []);

  const setStatus = useCallback(
    async (text: string, emoji: string, expirationMinutes: number) => {
      const token = await getSlackToken();
      if (!token) throw new Error("Not authorized");
      await setSlackStatus(token, text, emoji, expirationMinutes);
    },
    [],
  );

  const clearStatusCallback = useCallback(async () => {
    const token = await getSlackToken();
    if (!token) throw new Error("Not authorized");
    await clearSlackStatus(token);
  }, []);

  const enableDNDCallback = useCallback(async (minutes: number) => {
    const token = await getSlackToken();
    if (!token) throw new Error("Not authorized");
    await enableDND(token, minutes);
  }, []);

  const disableDNDCallback = useCallback(async () => {
    const token = await getSlackToken();
    if (!token) throw new Error("Not authorized");
    await disableDND(token);
  }, []);

  return {
    isAuthorized,
    isLoading,
    authorize,
    disconnect,
    setStatus,
    clearStatus: clearStatusCallback,
    enableDND: enableDNDCallback,
    disableDND: disableDNDCallback,
    checkAuth,
  };
}
