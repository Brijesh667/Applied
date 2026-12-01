import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { assistantApi } from "../api/endpoints.js";
import { queryKeys } from "../api/queryKeys.js";

const AssistantContext = createContext(null);

let messageCounter = 0;

function createMessage(role, text, actions = []) {
  messageCounter += 1;
  return {
    id: `assistant-${Date.now()}-${messageCounter}`,
    role,
    text,
    actions,
  };
}

function useApplicationId(pathname) {
  const match = pathname.match(/^\/applications\/([a-f0-9]{24})(?:\/|$)/i);
  return match ? match[1] : null;
}

export function AssistantProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const sendingRef = useRef(false);
  const location = useLocation();
  const queryClient = useQueryClient();

  const statusQuery = useQuery({
    queryKey: queryKeys.assistant.status,
    queryFn: assistantApi.status,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const applicationId = useApplicationId(location.pathname);
  const contextRef = useRef(null);
  contextRef.current = {
    path: location.pathname,
    applicationId,
    timezone:
      Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  };

  const openerRef = useRef(null);
  const closeTimerRef = useRef(null);

  const open = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    openerRef.current =
      document.activeElement &&
      typeof document.activeElement.focus === "function"
        ? document.activeElement
        : null;
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    const opener = openerRef.current;
    if (!opener) return;
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      if (document.contains(opener)) opener.focus({ preventScroll: true });
    }, 250);
  }, []);

  const sendMessage = useCallback(
    async (rawText) => {
      const text = typeof rawText === "string" ? rawText.trim() : "";
      if (!text || sendingRef.current) return;
      if (statusQuery.data?.available === false) return;

      sendingRef.current = true;
      setIsSending(true);

      setMessages((current) => [...current, createMessage("user", text)]);

      try {
        const data = await assistantApi.send({
          message: text,
          context: contextRef.current,
        });

        setMessages((current) => [
          ...current,
          createMessage(
            "assistant",
            data?.reply || "Done.",
            Array.isArray(data?.actions) ? data.actions : [],
          ),
        ]);

        if (Array.isArray(data?.actions) && data.actions.length > 0) {
          queryClient.invalidateQueries({
            queryKey: queryKeys.applications.all,
          });
          queryClient.invalidateQueries({ queryKey: queryKeys.stats });

          for (const action of data.actions) {
            if (action.applicationId) {
              queryClient.invalidateQueries({
                queryKey: queryKeys.applications.detail(action.applicationId),
              });
            }
          }
        }
      } catch (error) {
        setMessages((current) => [
          ...current,
          createMessage(
            "error",
            error?.message || "The assistant could not complete that.",
          ),
        ]);
      } finally {
        sendingRef.current = false;
        setIsSending(false);
      }
    },
    [queryClient, statusQuery.data],
  );

  const reset = useCallback(async () => {
    setMessages([]);
    try {
      await assistantApi.reset();
    } catch {
      // The visible thread is already cleared; a stale server draft expires
      // after 30 minutes anyway.
    }
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      open,
      close,
      messages,
      isSending,
      sendMessage,
      reset,
      status: statusQuery.data || null,
      statusLoading: statusQuery.isLoading,
      available: statusQuery.data?.available !== false,
    }),
    [
      isOpen,
      open,
      close,
      messages,
      isSending,
      sendMessage,
      reset,
      statusQuery.data,
      statusQuery.isLoading,
    ],
  );

  return (
    <AssistantContext.Provider value={value}>
      {children}
    </AssistantContext.Provider>
  );
}

export function useAssistant() {
  const context = useContext(AssistantContext);
  if (!context) {
    throw new Error("useAssistant must be used inside AssistantProvider");
  }
  return context;
}

export default AssistantContext;
