"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = "info") => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        removeToast(id);
      }, 4500);
    },
    [removeToast]
  );

  const value = React.useMemo(
    () => ({
      toast: addToast,
      success: (msg) => addToast(msg, "success"),
      error: (msg) => addToast(msg, "error"),
      info: (msg) => addToast(msg, "info"),
    }),
    [addToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full px-4 sm:px-0">
        {toasts.map((item) => (
          <div
            key={item.id}
            className={cn(
              "pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-full shadow-xl border text-xs font-semibold transition-all bg-white",
              item.type === "success" && "border-[#BBF7D0] text-[#166534]",
              item.type === "error" && "border-[#FECACA] text-[#991B1B]",
              item.type === "info" && "border-[#BA96C1] text-[#4B3F6E]"
            )}
          >
            <div className="flex items-center gap-2.5 pl-1">
              {item.type === "success" && <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />}
              {item.type === "error" && <AlertCircle className="h-4 w-4 text-[#EF4444] shrink-0" />}
              {item.type === "info" && <Info className="h-4 w-4 text-[#6C5F8D] shrink-0" />}
              <span className="text-[#2D2545] font-medium">{item.message}</span>
            </div>
            <button
              onClick={() => removeToast(item.id)}
              className="p-1 rounded-full text-[#9C8CB9] hover:text-[#4B3F6E] hover:bg-[#FAF8FC] transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return context;
}
