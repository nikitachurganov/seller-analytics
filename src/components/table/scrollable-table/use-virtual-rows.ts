import { computed, toValue } from 'vue'
import type { Ref, MaybeRefOrGetter } from 'vue'
import type { UnwrapRef, StyleValue } from 'vue'
import { useVirtualizer } from '@tanstack/vue-virtual'

/** Опции виртуализатора */
export type VirtualizerOptions = UnwrapRef<Parameters<typeof useVirtualizer>[0]>

/**
 * Виртуальные строки
 *
 * @param options       Опции виртуализатора
 * @param headingHeight Высота шапки
 * @param rowHeight     Высота строки
 * @param isDynamic     Высота строки зависит от контента
 * @param scrollHeight  Высота скролла
 */
const useVirtualRows = (
  options: Ref<VirtualizerOptions>,
  headingHeight: MaybeRefOrGetter<number>,
  rowHeight: number,
  isDynamic: boolean = false,
  scrollHeight: MaybeRefOrGetter<number> = 0,
) => {
  const rowVirtualizer = useVirtualizer(options)

  const virtualRows = computed(() => rowVirtualizer.value.getVirtualItems())
  const totalSize = computed(() => rowVirtualizer.value.getTotalSize())

  const containerStyle = computed<StyleValue>(() => {
    const value = totalSize.value + toValue(headingHeight) + toValue(scrollHeight)
    const height = `${value}px`

    if (isDynamic) {
      return { position: 'relative', height }
    }

    return { height }
  })

  /**
   * Получить стили строки
   *
   * @param start Начальная позиция строки
   * @param index Индекс строки
   */
  const getRowStyle = (start: number, index: number = 0): StyleValue => {
    if (isDynamic) {
      return {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        transform: `translateY(${start}px)`,
      }
    }

    return {
      height: `${rowHeight}px`,
      transform: `translateY(${start - index * rowHeight}px)`,
    }
  }

  /**
   * Колбэк для измерения реальной высоты строки
   *
   * @param element DOM-элемент строки
   */
  const measureElement = (element: Element | null) => {
    const isMeasure = isDynamic && element

    if (isMeasure) {
      rowVirtualizer.value.measureElement(element)
    }
  }

  return {
    virtualRows,
    containerStyle,
    getRowStyle,
    measureElement,
  }
}

export default useVirtualRows
