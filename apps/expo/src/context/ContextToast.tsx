import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { View } from "react-native";
import Animated, { Keyframe } from "react-native-reanimated";

import { Toast } from "../components/atoms/Toast/Toast";

interface ToastConfig {
  title?: string;
  message: string;
  variant?: "error" | "success" | "warning" | "info";
  duration?: number;
}
interface ToastContextValue {
  showToast: (config: ToastConfig) => void;
}
interface ProviderToastProps {
  children: ReactNode;
}

const defaultDuration = 4000;
const toastEntering = new Keyframe({
  0: { opacity: 0, transform: [{ translateY: -80 }] },
  100: { opacity: 1, transform: [{ translateY: 0 }] },
}).duration(200);
const toastExiting = new Keyframe({
  0: { opacity: 1, transform: [{ translateY: 0 }] },
  100: { opacity: 0, transform: [{ translateY: -80 }] },
}).duration(200);
const ContextToast = createContext<ToastContextValue | null>(null);

function ProviderToast({ children }: ProviderToastProps) {
  const [toast, setToast] = useState<(ToastConfig & { key: number }) | null>(
    null,
  );
  const nextKey = useRef(0);
  const showToast = useCallback((config: ToastConfig) => {
    nextKey.current += 1;
    setToast({ ...config, key: nextKey.current });
  }, []);
  const value = useMemo(() => ({ showToast }), [showToast]);
  const toastKey = toast?.key;
  const duration = toast?.duration ?? defaultDuration;

  function dismiss() {
    setToast(null);
  }

  useEffect(() => {
    if (toastKey === undefined) return;
    const timer = setTimeout(() => setToast(null), duration);
    return () => clearTimeout(timer);
  }, [toastKey, duration]);

  return (
    <ContextToast.Provider value={value}>
      <View className="flex-1">
        {children}
        <View
          pointerEvents="box-none"
          className="left-space-4 right-space-4 absolute top-[calc(env(safe-area-inset-top)+16px)] z-[999]"
        >
          {toast ? (
            <Animated.View
              key={toast.key}
              entering={toastEntering}
              exiting={toastExiting}
            >
              <Toast
                title={toast.title}
                message={toast.message}
                variant={toast.variant}
                onDismiss={dismiss}
              />
            </Animated.View>
          ) : null}
        </View>
      </View>
    </ContextToast.Provider>
  );
}

function useContextToast() {
  const context = useContext(ContextToast);
  if (!context) throw new Error("useContextToast requires ProviderToast.");
  return context;
}

export { ProviderToast, useContextToast };
export type { ToastConfig, ToastContextValue };
