import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { AnimatorNode, AnimatorState, AnimatorSubscriber } from '@arwes/animator'

import { createBackgroundGridLines } from './createBackgroundGridLines'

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
}

const requestAnimationFrame = vi.fn()
const cancelAnimationFrame = vi.fn()
let frameId = 0

const createContext = (): any => ({
  setTransform: vi.fn(),
  scale: vi.fn(),
  clearRect: vi.fn(),
  setLineDash: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
  closePath: vi.fn()
})

const createCanvas = (): HTMLCanvasElement => {
  const canvas = document.createElement('canvas')
  const context = createContext()

  vi.spyOn(canvas, 'getContext').mockReturnValue(context)
  vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 300, 150))

  return canvas
}

const createAnimator = (): {
  animator: AnimatorNode
  emit: (state: AnimatorState) => void
} => {
  let subscriber: AnimatorSubscriber | undefined

  const animator: any = {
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

test('Should cancel superseded opacity transitions', () => {
  const canvas = createCanvas()
  const { animator, emit } = createAnimator()
  const background = createBackgroundGridLines({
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
