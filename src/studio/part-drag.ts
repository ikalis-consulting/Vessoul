// Dragging parts into a new alternative, with dnd-kit's plain-page version. It loads only when someone opens the Morph Studio.
// Every part has an Add button that does the same thing (A11Y-02), so the page works before this loads and if it never does.
import {
  Accessibility,
  DragDropManager,
  Draggable,
  Droppable,
  PointerActivationConstraints as Start,
  PointerSensor,
} from "@dnd-kit/dom";

const on = (event: PointerEvent, selector: string) =>
  event.target instanceof Element && !!event.target.closest(selector);
const pointer = PointerSensor.configure({
  // The grip drags at once. Elsewhere a finger has to rest first, so a swipe still scrolls the page.
  activationConstraints: (event) =>
    event.pointerType === "mouse" || on(event, ".qgrip")
      ? [new Start.Distance({ value: 5 })]
      : [new Start.Delay({ value: 250, tolerance: 8 })],
  preventActivation: (event) => on(event, "button, input"),
});

/** Lets every `[data-part]` inside `from` be dropped on `box`. Returns a way to stop. */
export function dropParts(
  from: HTMLElement,
  box: HTMLElement,
  onDrop: (part: string) => void,
): () => void {
  const manager = new DragDropManager({
    sensors: [pointer],
    plugins: (defaults) => defaults.filter((p) => p !== Accessibility),
  });
  new Droppable({ id: "new-alternative", element: box }, manager);
  for (const element of from.querySelectorAll<HTMLElement>("[data-part]"))
    new Draggable({ id: element.dataset["part"]!, element }, manager);
  const over = (yes: boolean) => box.toggleAttribute("data-over", yes);
  manager.monitor.addEventListener("dragover", ({ operation }) => over(!!operation.target));
  manager.monitor.addEventListener("dragend", ({ canceled, operation: { source, target } }) => {
    over(false);
    // After dnd-kit has put the page back as it was.
    if (!canceled && source && target) setTimeout(() => onDrop(String(source.id)));
  });
  return () => {
    over(false);
    manager.destroy();
  };
}
