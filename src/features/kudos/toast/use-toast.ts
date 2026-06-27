/**
 * Public hook for triggering in-app toasts.
 * Requires ToastProvider in the tree (see toast-context.tsx).
 */
import { useToastContext } from './toast-context';

export interface UseToastResult {
  showToast: (message: string) => void;
}

export function useToast(): UseToastResult {
  return useToastContext();
}
