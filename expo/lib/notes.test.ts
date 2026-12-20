import { expect, test } from "bun:test";

import { cloneNote, createNote, isEmptyNote, sortNotes, type Note } from "./notes";

const list: Note = {
  ...createNote("list", "a", 100),
  title: "Shopping",
  items: [{ id: "i1", text: "Milk", done: true }],
  favourite: true,
  example: true,
};

test("a clone is an independent copy with the same content", () => {
  let n = 0;
  const copy = cloneNote(list, "b", 200, () => `c${++n}`);
  expect(copy.id).toBe("b");
  expect(copy.title).toBe("Shopping");
  expect(copy.items).toEqual([{ id: "c1", text: "Milk", done: true }]);
  expect(copy.favourite).toBe(false);
  expect(copy.example).toBe(false);
  copy.items[0].text = "Bread";
  expect(list.items[0].text).toBe("Milk");
});

test("favourites come first, then the most recently changed", () => {
  const old = { ...createNote("note", "old", 1), favourite: true };
  const mid = createNote("note", "mid", 5);
  const recent = createNote("note", "new", 9);
  expect(sortNotes([mid, recent, old]).map((n) => n.id)).toEqual(["old", "new", "mid"]);
});

test("a note with nothing written in it is empty", () => {
  expect(isEmptyNote(createNote("note"))).toBe(true);
  expect(isEmptyNote({ ...createNote("list"), items: [{ id: "x", text: "  ", done: false }] })).toBe(true);
  expect(isEmptyNote(list)).toBe(false);
});
