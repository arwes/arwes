import { expectTypeOf, test } from 'vitest'

import { filterProps } from './filterProps.js'

test('Should make keys optional when their values can be undefined', () => {
  const getProps = (
    optional: string | undefined
  ): { required: string; optional: string | undefined } => ({ required: 'value', optional })
  const result = filterProps(getProps(undefined))

  expectTypeOf(result.required).toEqualTypeOf<string>()
  expectTypeOf(result.optional).toEqualTypeOf<string | undefined>()

  const withoutOptional: typeof result = { required: 'value' }
  expectTypeOf(withoutOptional.required).toEqualTypeOf<string>()
})
