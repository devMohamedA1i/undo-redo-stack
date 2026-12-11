import { describe, expect, it } from "vitest";
import { UndoRedoStack } from "../src/stack";

describe("UndoRedoStack", () => {
  it("undoes and redoes", () => {
    const stack = new UndoRedoStack(1);
    stack.push(2); stack.push(3);
    expect(stack.undo()).toBe(2);
    expect(stack.redo()).toBe(3);
    expect(stack.canRedo).toBe(false);
  });

  it("clears future on new push", () => {
    const stack = new UndoRedoStack("a");
    stack.push("b"); stack.undo(); stack.push("c");
    expect(stack.canRedo).toBe(false);
    expect(stack.present).toBe("c");
  });

  it("coalesces rapid same-key edits", () => {
    let now = 1000;
    const stack = new UndoRedoStack("", { coalesceWindowMs: 500, now: () => now });
    stack.push("a", "typing");
    now += 100;
    stack.push("ab", "typing");
    expect(stack.undo()).toBe("");
  });

  it("enforces max history and batch", () => {
    const stack = new UndoRedoStack(0, { maxHistory: 2 });
    stack.push(1); stack.push(2); stack.push(3);
    expect(stack.snapshot().past).toEqual([1, 2]);
    stack.batch([4, 5]);
    expect(stack.present).toBe(5);
    expect(stack.undo()).toBe(3);
  });
});
