/**
 * Minimal in-app toast system — no external dependencies.
 * Single ephemeral message, auto-dismiss after 2500ms, fade animation.
 * Dark pill, cream text, bottom of screen.
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

// ─── context ──────────────────────────────────────────────────────────────────

interface ToastContextValue {
  showToast: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

// ─── constants ────────────────────────────────────────────────────────────────

const AUTO_DISMISS_MS = 2500;
const FADE_DURATION_MS = 200;

// ─── provider ─────────────────────────────────────────────────────────────────

export function ToastProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [message, setMessage] = useState('');
  const opacity = useRef(new Animated.Value(0)).current;
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (msg: string) => {
      // Cancel any in-flight dismiss timer.
      if (dismissTimer.current !== null) {
        clearTimeout(dismissTimer.current);
        dismissTimer.current = null;
      }

      setMessage(msg);

      // Fade in.
      Animated.timing(opacity, {
        toValue: 1,
        duration: FADE_DURATION_MS,
        useNativeDriver: true,
      }).start();

      // Auto-dismiss after delay.
      dismissTimer.current = setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: FADE_DURATION_MS,
          useNativeDriver: true,
        }).start(() => {
          setMessage('');
        });
        dismissTimer.current = null;
      }, AUTO_DISMISS_MS);
    },
    [opacity],
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {message.length > 0 && (
        <View style={styles.container} pointerEvents="none">
          <Animated.View style={[styles.pill, { opacity }]}>
            <Text style={styles.text}>{message}</Text>
          </Animated.View>
        </View>
      )}
    </ToastContext.Provider>
  );
}

// ─── internal hook (used by use-toast.ts) ─────────────────────────────────────

export function useToastContext(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToastContext must be used within a ToastProvider');
  }
  return ctx;
}

// ─── styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Absolute overlay sitting above all content — pointerEvents="none" passes taps through.
  container: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 9999,
  },
  // Dark pill — matches spec: dark background, cream text.
  pill: {
    backgroundColor: '#00101A',
    borderRadius: 24,
    paddingVertical: 10,
    paddingHorizontal: 20,
    maxWidth: 320,
  },
  text: {
    color: '#FAF5E4',
    fontSize: 14,
    fontFamily: 'Montserrat',
    fontWeight: '500',
    textAlign: 'center',
  },
});
