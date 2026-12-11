export interface HistoryOptions {
  maxHistory?: number;
  coalesceWindowMs?: number;
  now?: () => number;
}

export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

export class UndoRedoStack<T> {
  private past: T[] = [];
  private future: T[] = [];
  private listeners = new Set<() => void>();
  private lastKey: string | undefined;
  private lastAt = 0;
  private readonly maxHistory: number;
  private readonly coalesceWindowMs: number;
  private readonly now: () => number;

  constructor(
    private presentValue: T,
    options: HistoryOptions = {},
  ) {
    this.maxHistory = options.maxHistory ?? 100;
    this.coalesceWindowMs = options.coalesceWindowMs ?? 0;
    this.now = options.now ?? Date.now;
  }

  get present(): T { return this.presentValue; }
  get canUndo(): boolean { return this.past.length > 0; }
  get canRedo(): boolean { return this.future.length > 0; }

  snapshot(): HistoryState<T> {
    return { past: [...this.past], present: this.presentValue, future: [...this.future] };
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    for (const listener of this.listeners) listener();
  }

  private trim() {
    while (this.past.length > this.maxHistory) this.past.shift();
  }

  push(next: T, coalesceKey?: string): T {
    const now = this.now();
    const coalesce = coalesceKey !== undefined
      && coalesceKey === this.lastKey
      && now - this.lastAt <= this.coalesceWindowMs
      && this.coalesceWindowMs > 0;
    if (!coalesce) {
      if (!Object.is(next, this.presentValue)) this.past.push(this.presentValue);
      this.trim();
    }
    this.presentValue = next;
    this.future = [];
    this.lastKey = coalesceKey;
    this.lastAt = now;
    this.notify();
    return this.presentValue;
  }

  batch(values: T[]): T {
    if (values.length === 0) return this.presentValue;
    return this.push(values[values.length - 1]!);
  }

  undo(): T {
    const previous = this.past.pop();
    if (previous === undefined) return this.presentValue;
    this.future.unshift(this.presentValue);
    this.presentValue = previous;
    this.lastKey = undefined;
    this.notify();
    return this.presentValue;
  }

  redo(): T {
    const next = this.future.shift();
    if (next === undefined) return this.presentValue;
    this.past.push(this.presentValue);
    this.trim();
    this.presentValue = next;
    this.lastKey = undefined;
    this.notify();
    return this.presentValue;
  }

  jumpTo(index: number): T {
    const all = [...this.past, this.presentValue, ...this.future];
    const target = all[Math.max(0, Math.min(all.length - 1, index))];
    if (target === undefined) return this.presentValue;
    const at = all.indexOf(target);
    this.past = all.slice(0, at);
    this.future = all.slice(at + 1);
    this.presentValue = target;
    this.lastKey = undefined;
    this.notify();
    return this.presentValue;
  }

  clear(next?: T) {
    if (next !== undefined) this.presentValue = next;
    this.past = [];
    this.future = [];
    this.lastKey = undefined;
    this.notify();
  }
}
