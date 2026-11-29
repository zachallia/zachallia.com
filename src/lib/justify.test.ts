import { describe, expect, it } from 'vitest'
import { justify } from './justify'

const land = { w: 3, h: 2 }
const port = { w: 4, h: 5 }

describe('justify', () => {
  it('fills full rows exactly to the container width', () => {
    const boxes = [land, port, land, land, port, land, port]
    const rows = justify(boxes, 1200, 300, 8)
    for (const row of rows.slice(0, -1)) {
      const used = row.items.reduce((s, i) => s + (boxes[i].w / boxes[i].h) * row.height, 0) + 8 * (row.items.length - 1)
      expect(used).toBeCloseTo(1200, 5)
      expect(row.height).toBeLessThanOrEqual(300)
    }
  })

  it('keeps every item exactly once and in order', () => {
    const boxes = Array.from({ length: 23 }, (_, i) => (i % 3 ? land : port))
    const flat = justify(boxes, 900, 260, 6).flatMap((r) => r.items)
    expect(flat).toEqual(boxes.map((_, i) => i))
  })

  it('does not blow up a lonely last item', () => {
    const rows = justify([land], 1200, 300, 8)
    expect(rows).toHaveLength(1)
    expect(rows[0].height).toBe(300)
  })

  it('shrinks a single item on a narrow screen to fit the width', () => {
    const rows = justify([land], 300, 400, 8)
    expect(rows[0].height).toBeCloseTo(200)
  })
})
