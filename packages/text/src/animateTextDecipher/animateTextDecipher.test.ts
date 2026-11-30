import { afterEach, expect, test, vi } from 'vitest'

import { animateTextDecipher } from './animateTextDecipher'

let animationFrame: FrameRequestCallback | undefined

afterEach(() => {
  animationFrame = undefined
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test('Should decipher nested text nodes using document-wide character positions', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.999999)
  vi.stubGlobal(
    'requestAnimationFrame',
    vi.fn((callback: FrameRequestCallback): number => {
      animationFrame = callback
      return 1
    })
  )
  vi.stubGlobal('cancelAnimationFrame', vi.fn())

  const rootElement = document.createElement('div')
  const contentElement = document.createElement('div')
  contentElement.innerHTML = 'abc<b>def</b>'
  rootElement.appendChild(contentElement)

  const easing = vi.fn((progress: number): number => progress)
  const animation = animateTextDecipher({
    rootElement,
    contentElement,
    duration: 1,
    easing,
    characters: 'X'
  })

  animationFrame?.(100)
  animationFrame?.(600)

  expect(easing).toHaveBeenLastCalledWith(0.5)

  const cloneElement = rootElement.lastElementChild
  expect(cloneElement?.childNodes[0]?.textContent).toBe('abc')
  expect(cloneElement?.querySelector('b')?.textContent).toBe('XXX')

  animation.cancel()
})
