type FilteredProps<Props> = {
  [P in keyof Props as undefined extends Props[P] ? never : P]: Exclude<Props[P], undefined>
} & {
  [P in keyof Props as undefined extends Props[P] ? P : never]?: Exclude<Props[P], undefined>
}

const filterProps = <Props extends Record<string, unknown>>(props: Props): FilteredProps<Props> => {
  const propsNew: Record<string, unknown> = {}
  const keys = Object.keys(props)

  for (const key of keys) {
    if (props[key] !== undefined) {
      propsNew[key] = props[key]
    }
  }

  return propsNew as FilteredProps<Props>
}

export { filterProps }
