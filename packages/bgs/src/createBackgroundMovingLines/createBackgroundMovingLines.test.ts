import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest'
import type { AnimatorNode, AnimatorState, AnimatorSubscriber } from '@arwes/animator'

import { createBackgroundMovingLines } from './createBackgroundMovingLines'

class ResizeObserverMock {
  static instances: ResizeObserverMock[] = []

  readonly callback: ResizeObserverCallback
  readonly observe = vi.fn()
  readonly disconnect = vi.fn()
  readonly unobserve = vi.fn()

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback
    ResizeObserverMock.instances.push(this)
  }

  trigger(): void {
    this.callback([], this as unknown as ResizeObserver)
  }
}

const requestAnimationFrame = vi.fn()
const cancelAnimationFrame = vi.fn()
let frameId = 0

const createContext = (): any => ({
  setTransform: vi.fn(),
  scale: vi.fn(),
  clearRect: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
  closePath: vi.fn()
})

const createCanvas = (): {
  canvas: HTMLCanvasElement
  context: any
  rect: MockInstance<() => DOMRect>
} => {
  const canvas = document.createElement('canvas')
  const context = createContext()
  const rect = vi
    .spyOn(canvas, 'getBoundingClientRect')
    .mockReturnValue(new DOMRect(0, 0, 300, 150))

  vi.spyOn(canvas, 'getContext').mockReturnValue(context)

  return { canvas, context, rect }
}

const createAnimator = (): {
  animator: AnimatorNode
  emit: (state: AnimatorState) => void
} => {
  let subscriber: AnimatorSubscriber | undefined

  const animator: any = {
    settings: { duration: { interval: 10 } },
    subscribe: vi.fn((callback: AnimatorSubscriber): (() => void) => {
      subscriber = callback
      return vi.fn()
    })
  }

  return {
    animator,
    emit: (state: AnimatorState): void => {
      const node: any = {
        state,
        settings: { duration: { enter: 1, exit: 1 } }
      }
      subscriber?.(node)
    }
  }
}

beforeEach(() => {
  frameId = 0
  requestAnimationFrame.mockReset().mockImplementation(() => ++frameId)
  cancelAnimationFrame.mockReset()
  ResizeObserverMock.instances = []

  vi.stubGlobal('ResizeObserver', ResizeObserverMock)
  vi.stubGlobal('requestAnimationFrame', requestAnimationFrame)
  vi.stubGlobal('cancelAnimationFrame', cancelAnimationFrame)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test('Should regenerate moving lines after the canvas is resized', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.5)

  const { canvas, context, rect } = createCanvas()
  const background = createBackgroundMovingLines({
    canvas,
    settingsRef: { current: { distance: 30, sets: 5 } }
  })

  expect(context.moveTo).toHaveBeenCalledTimes(10)

  rect.mockReturnValue(new DOMRect(0, 0, 600, 150))
  context.moveTo.mockClear()

  const observer = ResizeObserverMock.instances[0]
  expect(observer).toBeDefined()
  observer?.trigger()

  expect(context.moveTo).toHaveBeenCalledTimes(20)
  background.cancel()
})

test('Should cancel superseded opacity transitions', () => {
  const { canvas } = createCanvas()
  const { animator, emit } = createAnimator()
  const background = createBackgroundMovingLines({
    canvas,
    animator,
    settingsRef: { current: {} }
  })

  emit('entering')
  const enterTransitionFrame = frameId

  emit('exiting')
  expect(cancelAnimationFrame).toHaveBeenCalledWith(enterTransitionFrame)
  const exitTransitionFrame = frameId

  emit('entered')
  expect(cancelAnimationFrame).toHaveBeenCalledWith(exitTransitionFrame)
  expect(canvas.style.opacity).toBe('1')

  background.cancel()
})
