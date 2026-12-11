# ts-undo-redo-stack

Immutable history manager with command batching, snapshots, coalescing, and Cmd+Z / Cmd+Shift+Z bindings.

Built in TypeScript for React and local-first web applications—lightweight, strictly typed, and verified with Vitest.

## Problem

Editors need predictable undo without coupling history logic to React state. This stack keeps past/present/future values immutable from the caller's perspective and supports rapid-edit coalescing.

## Quickstart

1. Install:

```bash
npm install
```

2. Use the stack:

```ts
import { UndoRedoStack } from 'ts-undo-redo-stack';

const history = new UndoRedoStack('');
history.push('hello');
history.undo();
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

`UndoRedoStack` stores past and future arrays, trims to `maxHistory`, and coalesces pushes with the same key inside `coalesceWindowMs`. `batch` creates one undo step. The React hook returns `present`, `push`, `undo`, `redo`, `canUndo`, and `canRedo`; `useUndoRedoHotkeys` maps Cmd/Ctrl+Z, Cmd/Ctrl+Shift+Z, and Cmd/Ctrl+Y.

## Usage

```tsx
const { present, push, undo, redo } = useUndoRedo({ text: '' });
push({ text: 'next' }, 'typing');
```

Exports are `UndoRedoStack`, `useUndoRedo`, and `useUndoRedoHotkeys`.

## License

Apache-2.0. See [LICENSE](LICENSE).
