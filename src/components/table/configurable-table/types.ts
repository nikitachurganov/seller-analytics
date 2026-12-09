import type { Component } from 'vue'
import type { Props as BaseCellProps } from '@/components/table/cells/types.ts'

/** Колонка в настраиваемой таблице */
export type Column = {
  /** Id */
  id: string
  /** Название */
  title?: string
  /** Ячейка */
  cell: Component
  /** Ячейка для общей строки */
  totalCell?: Component
  /** Шапка ячейки */
  headerCell?: Component
  /** Скелетон */
  skeleton?: Component
  /** Тултип */
  tooltip?: string
  /** Минимальная ширина */
  minWidth?: number
  /** Максимальная ширина */
  maxWidth?: number
  /** Скрыта ли */
  isHidden?: boolean
  /** Наличие подписи optional */
  isOptional?: boolean
} & Pick<BaseCellProps, 'align'>
