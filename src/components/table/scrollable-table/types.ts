import type { Props as TableRowHeaderProps } from '@/components/table/table-header-row/types.ts'

/** Строка */
export type Row = {
  /** Id */
  id: string
  /** Активна ли строка */
  isActive?: boolean
}

/** Props таблицы со скроллом */
export type Props<TData> = {
  /** Данные */
  data: TData[]
  /** Высота строки */
  rowHeight: number
  /** Высота строки зависит от контента */
  isDynamicRowHeight?: boolean
} & Pick<TableRowHeaderProps, 'isSeparators'>
