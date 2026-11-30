import { vi, test, expect, beforeEach, afterEach } from 'vitest'

import { createBackgroundPuffs } from './createBackgroundPuffs'

beforeEach(() => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn()
      disconnect = vi.fn()
    }
  )
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test.each([
  { quantity: 1, sets: 5 },
  { quantity: 7, sets: 5 },
  { quantity: 8, sets: 5 }
])('Should create exactly $quantity puffs across $sets sets', ({ quantity, sets }) => {
  const context = {
    setTransform: vi.fn(),
    scale: vi.fn(),
    clearRect: vi.fn(),
    createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    closePath: vi.fn()
  }
  const canvas = {
    width: 0,
    height: 0,
    style: { opacity: '' },
    getContext: () => context,
    getBoundingClientRect: () => ({ width: 100, height: 100 })
  } as unknown as HTMLCanvasElement

  createBackgroundPuffs({
    canvas,
    settingsRef: { current: { quantity, sets } }
  })

  expect(context.arc).toHaveBeenCalledTimes(quantity)
})
