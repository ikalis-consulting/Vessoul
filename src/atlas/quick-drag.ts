// Dragging for the Quick Rank cards, with dnd-kit's plain-page version. It loads only when someone reaches the cards.
// The buttons on each card do the same job (A11Y-02), so the page works before this loads and if it never does.
import {
  Accessibility,
  DragDropManager,
  PointerActivationConstraints as Start,
  PointerSensor,
} from "@dnd-kit/dom";
import { OptimisticSortingPlugin, Sortable, isSortable } from "@dnd-kit/dom/sortable";

const on = (event: PointerEvent, selector: string) =>
  event.target instanceof Element && !!event.target.closest(selector);
const pointer = PointerSensor.configure({
  // The grip drags at once. Elsewhere on the card a finger has to rest first, so a swipe still scrolls the page.
  activationConstraints: (event) =>
    event.pointerType === "mouse" || on(event, ".qgrip")
      ? [new Start.Distance({ value: 5 })]
      : [new Start.Delay({ value: 250, tolerance: 8 })],
  preventActivation: (event) => on(event, "button, a, .qmore"),
});

/** Makes the cards in a list draggable. Calls `onDrop` with the card's id and its new position. Returns a way to stop. */
export function sortable(list: HTMLElement, onDrop: (id: string, at: number) => void): () => void {
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const manager = new DragDropManager({
    sensors: [pointer],
    // The cards announce their own moves and have their own buttons, so dnd-kit's are left out.
    plugins: (defaults) => defaults.filter((p) => p !== Accessibility),
  });
  const items = [...list.children].filter((el): el is HTMLElement => el instanceof HTMLElement);
  for (const [index, element] of items.entries())
    new Sortable(
      {
        id: element.dataset["id"]!,
        index,
        element,
        plugins: [OptimisticSortingPlugin],
        transition: calm ? null : { duration: 200 },
      },
      manager,
    );
  manager.monitor.addEventListener("dragend", ({ canceled, operation: { source } }) => {
    if (!source || !isSortable(source)) return;
    const { id, index, initialIndex } = source;
    // After dnd-kit has put the page back as it was.
    if (!canceled && index !== initialIndex) setTimeout(() => onDrop(String(id), index));
  });
  return () => manager.destroy();
}
