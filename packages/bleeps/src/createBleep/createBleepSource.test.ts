import { expect, test, vi } from 'vitest'

import { type BleepSource, createBleepSource } from './createBleepSource'

class AudioBufferSourceMock {
  buffer: AudioBuffer | null = null
  loop = false
  loopStart = 0
  loopEnd = 0
  onended: (() => void) | null = null
  connect = vi.fn()
  disconnect = vi.fn()
  start = vi.fn()
  stop = vi.fn()
}

const createSetup = (
  loop = false
): { source: AudioBufferSourceMock; gain: object; bleepSource: BleepSource } => {
  const source = new AudioBufferSourceMock()
  const gain = {}
  const buffer: any = { duration: 1 }
  const context: any = {
    createBufferSource: vi.fn(() => source)
  }

  return {
    source,
    gain,
    bleepSource: createBleepSource({ context, buffer, gain, loop })
  }
}

test('Should report when a sound finishes naturally', () => {
  const { source, gain, bleepSource } = createSetup()

  expect(bleepSource.isPlaying).toBe(false)
  expect(bleepSource.isPlayed).toBe(false)

  bleepSource.play()

  expect(source.start).toHaveBeenCalledOnce()
  expect(bleepSource.isPlaying).toBe(true)
  expect(bleepSource.isPlayed).toBe(false)

  source.onended?.()

  expect(bleepSource.isPlaying).toBe(false)
  expect(bleepSource.isPlayed).toBe(true)
  expect(source.disconnect).toHaveBeenCalledWith(gain)

  bleepSource.play()
  expect(source.start).toHaveBeenCalledOnce()
})

test('Should finalize a stopped source only once', () => {
  const { source, gain, bleepSource } = createSetup()

  bleepSource.play()
  bleepSource.stop()
  source.onended?.()

  expect(source.stop).toHaveBeenCalledOnce()
  expect(source.disconnect).toHaveBeenCalledOnce()
  expect(source.disconnect).toHaveBeenCalledWith(gain)
  expect(bleepSource.isPlaying).toBe(false)
  expect(bleepSource.isPlayed).toBe(true)
})
