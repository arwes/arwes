import { beforeEach, expect, test, vi } from 'vitest'
import { createRoot, createSignal, type JSX } from 'solid-js'
import type * as AnimatorModule from '@arwes/animator'

import { Animator } from './Animator'

const mount = (component: () => JSX.Element): (() => void) => {
  let disposeRoot: (() => void) | undefined

  createRoot((dispose) => {
    disposeRoot = dispose
    component()
  })

  return () => disposeRoot?.()
}

const { node, register, unregister } = vi.hoisted(() => {
  const send = vi.fn()
  const node = { send }
  const register = vi.fn(() => node)
  const unregister = vi.fn()

  return { node, register, unregister }
})

vi.mock('solid-js', () => import('solid-js/dist/solid.js'))
vi.mock('solid-js/web', async () => {
  const web = await import('solid-js/web/dist/web.js')
  return { ...web }
})

vi.mock('@arwes/animator', async (importOriginal) => {
  const original = await importOriginal<typeof AnimatorModule>()

  return {
    ...original,
    createAnimatorSystem: () => ({ register, unregister })
  }
})

beforeEach(() => {
  vi.clearAllMocks()
})

test('Should set up and update an active animator node', async () => {
  const dispose = mount(() => Animator({ root: true }))

  await Promise.resolve()

  expect(node.send).toHaveBeenNthCalledWith(1, 'setup')
  expect(node.send).toHaveBeenNthCalledWith(2, 'update')

  dispose()
})

test('Should not send actions after the animator component is disposed', async () => {
  const dispose = mount(() => Animator({ root: true }))

  dispose()
  await Promise.resolve()

  expect(unregister).toHaveBeenCalledWith(node)
  expect(node.send).not.toHaveBeenCalled()
})

test('Should not send actions to a node unregistered by disabling the animator', async () => {
  const [disabled, setDisabled] = createSignal(false)
  const dispose = mount(() =>
    Animator({
      root: true,
      get disabled() {
        return disabled()
      }
    })
  )

  setDisabled(true)
  await Promise.resolve()

  expect(unregister).toHaveBeenCalledWith(node)
  expect(node.send).not.toHaveBeenCalled()

  dispose()
})
