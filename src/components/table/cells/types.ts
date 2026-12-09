/** Props */
export type Props = {
  /** Тег */
  tag?: keyof HTMLElementTagNameMap
  /** Размер горизонтальных паддингов */
  paddingInline?: 'sm' | 'md'
  /** Размер вертикальных паддингов */
  paddingVertical?: 'sm' | 'md'
  /** Выравнивание содержимого */
  align?: 'left' | 'right'
}
