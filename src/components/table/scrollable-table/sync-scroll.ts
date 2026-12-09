/**
 * Синхронизировать горизонтальную позицию скролла элемента
 *
 * @param xScrollPosition Позиция горизонтального скролла
 * @param element         Элемент, который нужно синхронизировать
 */
const syncScroll = (xScrollPosition: number, element: HTMLElement | null) => {
  const isSameLeft = element?.scrollLeft === xScrollPosition

  if (!element || isSameLeft) {
    return
  }

  element.scrollLeft = xScrollPosition
}

export default syncScroll
