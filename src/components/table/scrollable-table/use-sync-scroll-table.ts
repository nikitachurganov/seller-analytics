import { computed, ref, watch } from 'vue'
import type { Ref } from 'vue'
import type { StyleValue } from 'vue'
import { useResizeObserver, useScroll } from '@vueuse/core'
import syncScroll from '@/components/table/scrollable-table/sync-scroll.ts'

/**
 * Синхронизировать скролл таблицы
 *
 * @param containerRef Контейнер для виртуального скролла
 */
const useSyncScrollTable = (containerRef: Ref<HTMLElement | null>) => {
  const headerRef = ref<HTMLElement | null>(null)
  const scrollbarWidth = ref(0)

  const { x: containerX } = useScroll(containerRef)
  const { x: headerX } = useScroll(headerRef)

  const placeholderStyles = computed<StyleValue>(() => ({ flex: `0 0 ${scrollbarWidth.value}px` }))

  useResizeObserver(containerRef, (entries) => {
    const { target } = entries[0]!

    if ('offsetWidth' in target && 'number' === typeof target.offsetWidth) {
      scrollbarWidth.value = target?.offsetWidth - target?.clientWidth
    }
  })

  watch(containerX, (value) => syncScroll(value, headerRef.value))
  watch(headerX, (value) => syncScroll(value, containerRef.value))

  return {
    placeholderStyles,
    headerRef,
  }
}

export default useSyncScrollTable
