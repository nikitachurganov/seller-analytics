import { POSITIONS_MAP } from '@dns-modules/base-ui-tooltip'
import { type Props as BaseCellProps } from '../types'

type TooltipPosition = (typeof POSITIONS_MAP)[keyof typeof POSITIONS_MAP]

/** Пропсы */
export type Props = {
  /** Размер горизонтальных паддингов */
  paddingInline?: 'sm' | 'md'
  /** Размер вертикальных паддингов */
  paddingVertical?: 'sm' | 'md'
  /** Наличие подписи optional */
  isOptional?: boolean
  /** Тултип */
  tooltip?: string
  /** Позиция тултипа */
  tooltipPosition?: TooltipPosition
} & BaseCellProps
