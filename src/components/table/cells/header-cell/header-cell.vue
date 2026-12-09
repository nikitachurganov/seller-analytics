<script setup lang="ts">
import { POSITIONS_MAP } from '@dns-modules/base-ui-tooltip'
import { IconSystemInfoCircle } from '@dns-modules/font-icon'
import BaseCell from '@/components/table/cells/base-cell/base-cell.vue'
import type { Props } from '@/components/table/cells/header-cell/types'
import SenaryHeading from '@/components/table/shared/senary-heading.vue'
import { BaseUiTooltip as Tooltip } from '@dns-modules/base-ui-tooltip'

/**
 * Ячейка в заголовке таблицы
 */

withDefaults(defineProps<Props>(), {
  isOptional: false,
  tooltip: '',
  tooltipPosition: POSITIONS_MAP.BOTTOM,
  tag: 'th',
  paddingInline: 'md',
  paddingVertical: 'sm',
  align: 'left',
})
</script>

<template>
  <base-cell
    :tag="tag"
    :padding-inline="paddingInline"
    :padding-vertical="paddingVertical"
    :class="$style.cell"
    role="columnheader"
  >
    <div :class="$style.wrapper">
      <div :class="$style.container">
        <div
          :class="{
            [$style.info!]: true,
            [$style.right!]: align === 'right',
          }"
        >
          <div>
            <senary-heading tag="div">
              <slot />
            </senary-heading>

            <span v-if="isOptional" :class="$style.description">
              <template v-if="isOptional"> (optional) </template>
            </span>
          </div>

          <tooltip v-if="tooltip" tag="span" :position="tooltipPosition">
            <icon-system-info-circle :class="$style.icon" />

            <template #content>
              {{ tooltip }}
            </template>
          </tooltip>
        </div>

        <slot name="button" />
      </div>

      <slot name="sort" />
    </div>
  </base-cell>
</template>

<style lang="scss" module src="./header-cell.module.scss" />
