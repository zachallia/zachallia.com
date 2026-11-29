export type Box = { w: number; h: number }
export type Row = { items: number[]; height: number }

/**
 * Justified rows: pack items left to right at targetHeight, then scale each
 * row so it fills `width` exactly. The last row keeps targetHeight unless it
 * would overflow.
 */
export function justify(boxes: Box[], width: number, targetHeight: number, gap: number): Row[] {
  const rows: Row[] = []
  let cur: number[] = []
  let ratioSum = 0
  const fit = (ratio: number, count: number) => (width - gap * (count - 1)) / ratio

  boxes.forEach((b, i) => {
    cur.push(i)
    ratioSum += b.w / b.h
    const h = fit(ratioSum, cur.length)
    if (h <= targetHeight) {
      rows.push({ items: cur, height: h })
      cur = []
      ratioSum = 0
    }
  })
  if (cur.length) rows.push({ items: cur, height: Math.min(targetHeight, fit(ratioSum, cur.length)) })
  return rows
}
