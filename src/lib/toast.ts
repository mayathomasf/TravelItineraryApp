type ToastKind = "info" | "error" | "success";
export interface ToastMsg { id: number; text: string; kind: ToastKind }

type Listener = (t: ToastMsg) => void;
const listeners = new Set<Listener>();
let n = 0;

export function toast(text: string, kind: ToastKind = "info") {
  const msg = { id: ++n, text, kind };
  listeners.forEach((l) => l(msg));
}

export function onToast(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
