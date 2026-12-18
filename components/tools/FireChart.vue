<template>
  <div class="flex flex-col gap-4 border border-[#ece6e0] p-6">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="text-lg font-bold">總資產成長模擬</h2>
      <div class="flex gap-4 text-sm text-gray-600">
        <span class="flex items-center gap-1.5">
          <span class="bg-orange-accent size-3" />
          股票
        </span>
        <span class="flex items-center gap-1.5">
          <span class="size-3 bg-[#8a7f76]" />
          現金
        </span>
        <span class="flex items-center gap-1.5">
          <span class="w-4 border-t-2 border-dashed border-gray-900" />
          FIRE 目標
        </span>
      </div>
    </div>

    <div
      class="relative flex h-56 items-end gap-0.5 border-b border-gray-900"
      role="img"
      :aria-label="ariaLabel"
    >
      <div
        class="absolute inset-x-0 border-t-2 border-dashed border-gray-900"
        :style="{ bottom: `${targetPercent}%` }"
        aria-hidden="true"
      />
      <div
        v-for="bar in bars"
        :key="bar.age"
        class="flex min-w-0 flex-1 flex-col"
        :style="{ height: `${bar.heightPercent}%` }"
        :title="`${bar.age} 歲：NT$ ${formatMoney(bar.total)}`"
      >
        <div class="bg-orange-accent" :style="{ flexGrow: bar.stock }" />
        <div class="bg-[#8a7f76]" :style="{ flexGrow: bar.cash }" />
      </div>
    </div>

    <div class="flex gap-0.5" aria-hidden="true">
      <span
        v-for="bar in bars"
        :key="bar.age"
        class="min-w-0 flex-1 text-center text-xs whitespace-nowrap text-gray-600"
      >
        {{ bar.showLabel ? bar.age : '' }}
      </span>
    </div>

    <p class="text-sm text-gray-600">
      橫軸為年齡。每年把存款投入股票，股票依預期報酬率成長，現金維持不變。
    </p>
  </div>
</template>

<script setup lang="ts">
import type { FireYear } from '~/composables/useFireCalculator'

interface Props {
  series: FireYear[]
  target: number
}

const props = defineProps<Props>()

const formatter = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 0 })
const formatMoney = (value: number): string => formatter.format(value)

const top = computed(() =>
  Math.max(props.target, ...props.series.map(year => year.total), 1),
)

const targetPercent = computed(() => (props.target / top.value) * 100)

const bars = computed(() => {
  const step = props.series.length > 30 ? 10 : 5
  const lastIndex = props.series.length - 1

  return props.series.map((year, index) => ({
    ...year,
    heightPercent: (year.total / top.value) * 100,
    showLabel: index % step === 0 || index === lastIndex,
  }))
})

const ariaLabel = computed(() => {
  const first = props.series[0]
  const last = props.series[props.series.length - 1]
  if (!first || !last) return '總資產成長模擬'
  return `總資產從 ${first.age} 歲的 NT$ ${formatMoney(first.total)}，成長到 ${last.age} 歲的 NT$ ${formatMoney(last.total)}`
})
</script>
