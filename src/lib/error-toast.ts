/**
 * Unified error-toast API: user-facing error messages shown as
 * bottom-center toasts. This is the presentation layer only; every error
 * is still reported to Sentry via report-error.ts. Only errors the user
 * needs to know about get a toast.
 */

export type ErrorToast = {
  id: number;
  message: string;
};

type ToastListener = (toasts: ErrorToast[]) => void;

const MAX_TOASTS = 3;

let toasts: ErrorToast[] = [];
let nextId = 1;
const listeners = new Set<ToastListener>();

function emit(): void {
  const snapshot = [...toasts];
  for (const listener of listeners) listener(snapshot);
}

export function subscribeToToasts(listener: ToastListener): () => void {
  listeners.add(listener);
  listener([...toasts]);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Show an error toast. Newest appears on top; at most 3 are visible.
 * An identical message already on screen is not stacked again: the
 * existing toast id is returned and the stack is left untouched.
 */
export function toastError(message: string): number {
  const existing = toasts.find((toast) => toast.message === message);
  if (existing) return existing.id;
  const id = nextId++;
  toasts = [{ id, message }, ...toasts].slice(0, MAX_TOASTS);
  emit();
  return id;
}

export function dismissToast(id: number): void {
  if (!toasts.some((toast) => toast.id === id)) return;
  toasts = toasts.filter((toast) => toast.id !== id);
  emit();
}

/**
 * Message keys for the `errorToast` message namespace. Status-code
 * specific but generic: the user cannot take corrective action, so the
 * copy names the failure without jargon or raw status codes. Callers
 * translate the key with the active locale's messages.
 */
// Only failures this site can actually produce: it has no accounts,
// sessions, or write forms, so there is no session/permission/conflict
// copy. Those statuses fall through to the generic message.
export type ErrorMessageKey =
  | "networkError"
  | "notFound"
  | "rateLimited"
  | "serverError"
  | "unknownError";

export function getErrorMessageKey(error: unknown): ErrorMessageKey {
  if (error instanceof TypeError) {
    return "networkError";
  }
  const status = getHttpStatus(error);
  switch (status) {
    case 404:
      return "notFound";
    case 429:
      return "rateLimited";
    default:
      break;
  }
  if (status !== undefined && status >= 500 && status <= 599) {
    return "serverError";
  }
  return "unknownError";
}

function getHttpStatus(error: unknown): number | undefined {
  if (error instanceof Response) return error.status;
  if (typeof error === "object" && error !== null && "status" in error) {
    const status = (error as { status: unknown }).status;
    if (typeof status === "number" && Number.isInteger(status)) return status;
  }
  return undefined;
}
