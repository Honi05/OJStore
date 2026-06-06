export const SHIPPING_THRESHOLD = 2999
export const SHIPPING_COST = 99

export function calcShipping(subtotal: number): number {
  return subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST
}
