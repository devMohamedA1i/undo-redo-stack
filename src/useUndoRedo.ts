import { useCallback, useState } from "react";
import { UndoRedoStack } from "./stack.js";

export function useUndoRedo<T>(initial: T, options?: ConstructorParameters<typeof UndoRedoStack<T>>[1]) {
  const [stack] = useState(() => new UndoRedoStack(initial, options));
  const [version, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((v) => v + 1), []);

  const push = useCallback((value: T, key?: string) => { const next = stack.push(value, key); bump(); return next; }, [stack, bump]);
  const undo = useCallback(() => { const next = stack.undo(); bump(); return next; }, [stack, bump]);
  const redo = useCallback(() => { const next = stack.redo(); bump(); return next; }, [stack, bump]);

  void version;
  return { present: stack.present, push, undo, redo, canUndo: stack.canUndo, canRedo: stack.canRedo, stack };
}

export function useUndoRedoHotkeys<T>(api: ReturnType<typeof useUndoRedo<T>>) {
  const handler = useCallback((event: KeyboardEvent) => {
    const mod = event.metaKey || event.ctrlKey;
    if (!mod) return;
    if (event.key.toLowerCase() === "z" && event.shiftKey) { event.preventDefault(); api.redo(); }
    else if (event.key.toLowerCase() === "z") { event.preventDefault(); api.undo(); }
    else if (event.key.toLowerCase() === "y") { event.preventDefault(); api.redo(); }
  }, [api]);
  return handler;
}
