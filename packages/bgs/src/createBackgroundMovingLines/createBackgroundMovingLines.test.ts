import { vi, test, expect, beforeEach, afterEach } from 'vitest'

import { createBackgroundMovingLines } from './createBackgroundMovingLines'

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

test('Should respect random minimums when creating lines', () => {
  const context = {
    setTransform: vi.fn(),
    scale: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    closePath: vi.fn()
  }
  const canvas = {
    width: 0,
    height: 0,
    style: { opacity: '' },
    getContext: () => context,
    getBoundingClientRect: () => ({ width: 300, height: 100 })
  } as unknown as HTMLCanvasElement

  createBackgroundMovingLines({
    canvas,
    settingsRef: { current: { sets: 1 } }
  })

  expect(context.stroke).toHaveBeenCalledTimes(1)
  expect(context.lineTo).toHaveBeenCalledWith(expect.any(Number), -10)
})
