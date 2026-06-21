export const ORDER_STAGES = [
  "Pending Design",
  "Awaiting Approval",
  "Printing",
  "Framing",
  "Packaging",
  "Ready for Pickup",
  "Delivered"
] as const;

export type OrderStage = typeof ORDER_STAGES[number];

export function isValidTransition(currentStage: OrderStage, newStage: OrderStage): boolean {
  const currentIndex = ORDER_STAGES.indexOf(currentStage);
  const newIndex = ORDER_STAGES.indexOf(newStage);

  if (currentIndex === -1 || newIndex === -1) return false;
  if (currentStage === "Delivered") return false;

  return newIndex === currentIndex + 1;
}