// Общая настройка Chart.js под стилистику кабинета: шрифт, цвета из CSS-переменных, подсказки
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js'
import { onBeforeUnmount, onMounted, ref } from 'vue'

Chart.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
)

Chart.defaults.font.family = "'PT Sans', sans-serif"
Chart.defaults.font.size = 14
// Только длительность: если заменить объект анимации целиком, Chart.js теряет функцию плавности
if (Chart.defaults.animation) Chart.defaults.animation.duration = 300

/** Значение CSS-переменной текущей темы; принимает «var(--name)», «--name» или готовый цвет */
export const resolveColor = (color: string) => {
  const name = color.match(/^var\((--[\w-]+)\)$/)?.[1] ?? (color.startsWith('--') ? color : null)
  if (!name) return color
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || color
}

/** Цвет с прозрачностью: canvas не понимает color-mix, поэтому переводим hex в rgba */
export const withAlpha = (color: string, alpha: number) => {
  const value = resolveColor(color)
  const hex = value.match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1]
  if (!hex) return value
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16))
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

/** Вертикальный градиент как в макетах: сверху 40 %, к низу почти прозрачно (плотнее макета — узкие столбики иначе теряются) */
export const fadeDown =
  (color: string) =>
  ({ chart }: { chart: Chart }): string | CanvasGradient => {
    const area = chart.chartArea
    if (!area) return withAlpha(color, 0.2)
    const gradient = chart.ctx.createLinearGradient(0, area.top, 0, area.bottom)
    gradient.addColorStop(0, withAlpha(color, 0.4))
    gradient.addColorStop(1, withAlpha(color, 0.04))
    return gradient
  }

/** Подсказка в цветах карточек сервиса */
export const tooltipTheme = () => ({
  backgroundColor: resolveColor('--surface'),
  borderColor: resolveColor('--border-strong'),
  borderWidth: 1,
  titleColor: resolveColor('--text'),
  bodyColor: resolveColor('--text'),
  padding: 10,
  cornerRadius: 8,
  boxPadding: 4,
  usePointStyle: true,
  titleFont: { weight: 'bold' as const, size: 13 },
  bodyFont: { size: 13 },
})

/** Счётчик, который растёт при смене светлой/тёмной темы — чтобы графики перекрасились */
export const useThemeVersion = () => {
  const version = ref(0)
  let observer: MutationObserver | undefined
  onMounted(() => {
    observer = new MutationObserver(() => version.value++)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
  })
  onBeforeUnmount(() => observer?.disconnect())
  return version
}

export { Chart }
