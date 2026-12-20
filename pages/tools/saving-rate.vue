<template>
  <div>
    <section class="bg-cream-peach px-6 pt-10 pb-12">
      <div class="mx-auto flex max-w-5xl flex-col gap-4">
        <nav aria-label="麵包屑" class="flex gap-2 text-sm text-gray-600">
          <NuxtLink to="/tools" class="hover:text-gray-900">小工具</NuxtLink>
          <span aria-hidden="true">/</span>
          <span class="text-gray-900">儲蓄率計算機</span>
        </nav>
        <h1 class="text-3xl font-bold md:text-4xl">個人儲蓄率計算機</h1>
        <p class="max-w-2xl leading-loose text-gray-700 md:text-lg">
          輸入每月收入、生活支出與投資金額，看看你每個月真正留下多少錢，以及這個儲蓄率讓財務自由提早多少年。
        </p>
      </div>
    </section>

    <div class="mx-auto flex max-w-5xl flex-col gap-12 px-6 py-12">
      <div class="flex flex-col items-start gap-8 lg:flex-row">
        <form
          aria-label="試算條件"
          class="flex w-full flex-col gap-6 bg-white p-8 shadow-lg lg:w-2/5"
          @submit.prevent
        >
          <p class="text-sm font-bold tracking-[0.16em] text-[#8a4a1c]">
            每月金流
          </p>
          <UFormField
            v-for="field in fields"
            :key="field.key"
            :label="field.label"
            :name="field.key"
            :help="field.help"
            size="lg"
          >
            <UInput
              v-model.number="form[field.key]"
              type="number"
              min="0"
              step="1000"
              inputmode="numeric"
              class="w-full"
            >
              <template #leading>
                <span class="text-sm text-gray-600">NT$</span>
              </template>
              <template #trailing>
                <span class="text-sm text-gray-600">元</span>
              </template>
            </UInput>
          </UFormField>

          <div class="flex flex-col gap-2.5 border-t border-[#f0dcc8] pt-5">
            <span class="text-sm text-gray-600">快速帶入範例</span>
            <div class="flex flex-wrap gap-2">
              <UButton
                v-for="preset in presets"
                :key="preset.label"
                type="button"
                size="lg"
                color="neutral"
                variant="outline"
                class="cursor-pointer"
                @click="applyPreset(preset.value)"
              >
                {{ preset.label }}
              </UButton>
            </div>
          </div>
        </form>

        <section
          aria-label="試算結果"
          aria-live="polite"
          class="flex w-full min-w-0 flex-col gap-6 lg:w-3/5"
        >
          <div class="flex flex-col gap-5 bg-[#1f1b18] p-9 text-white">
            <div class="flex flex-wrap items-end justify-between gap-4">
              <div class="flex flex-col gap-1.5">
                <span class="text-[#e6ddd5]">你的總儲蓄率（含投資）</span>
                <span
                  class="text-orange-light text-5xl leading-none font-black md:text-6xl"
                >
                  {{ formatRate(result.totalRate) }}
                </span>
              </div>
              <span
                v-if="level"
                class="px-3.5 py-1.5 text-sm font-bold text-[#1f1b18]"
                :class="level.class"
              >
                {{ level.label }}
              </span>
            </div>

            <div class="flex flex-col gap-2.5">
              <div
                class="flex h-4 bg-[#3a3430]"
                role="img"
                :aria-label="barLabel"
              >
                <div
                  v-for="segment in segments"
                  :key="segment.label"
                  :class="segment.color"
                  :style="{ width: segment.width }"
                />
              </div>
              <div
                class="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#e6ddd5]"
              >
                <span
                  v-for="segment in segments"
                  :key="segment.label"
                  class="flex items-center gap-1.5"
                >
                  <span
                    class="size-2.5"
                    :class="segment.color"
                    aria-hidden="true"
                  />
                  {{ segment.label }} {{ segment.percent }}
                </span>
              </div>
            </div>

            <p
              v-if="result.overspend"
              class="bg-[#4a2a1c] px-3.5 py-2.5 text-sm text-[#ffd9c2]"
            >
              支出加上投資超過收入，每月現金為負，請檢查數字。
            </p>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div
              v-for="stat in stats"
              :key="stat.label"
              class="bg-cream-peach flex flex-col gap-1.5 p-6"
            >
              <span class="text-sm text-gray-600">{{ stat.label }}</span>
              <span class="text-2xl font-bold break-all md:text-3xl">
                {{ stat.value }}
              </span>
              <span class="text-sm text-gray-600">{{ stat.note }}</span>
            </div>
          </div>

          <div
            class="border-orange-light flex flex-wrap items-center justify-between gap-4 border p-6"
          >
            <div class="flex flex-[1_1_260px] flex-col gap-1.5">
              <span class="text-sm font-bold tracking-[0.16em] text-[#8a4a1c]">
                對 FIRE 的意義
              </span>
              <span class="leading-loose text-gray-700">
                以這個儲蓄率、年報酬 5%、4% 法則從零開始，大約需要
              </span>
            </div>
            <span class="text-4xl font-black whitespace-nowrap">
              {{ fireYearsText }}
            </span>
            <UButton
              to="/tools/fire"
              size="lg"
              variant="link"
              color="neutral"
              trailing-icon="i-lucide-arrow-right"
              class="basis-full px-0 font-bold"
            >
              前往 FIRE 計算機試算
            </UButton>
          </div>
        </section>
      </div>

      <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-bold">儲蓄率越高，財務自由越近</h2>
        <div class="overflow-x-auto">
          <ul class="grid min-w-[700px] grid-cols-6 gap-2">
            <li
              v-for="row in fireTable"
              :key="row.rate"
              class="flex flex-col gap-1 p-4"
              :class="
                row.active
                  ? 'bg-orange-light outline-2 outline-[#1f1b18]'
                  : 'bg-cream-peach'
              "
              :aria-current="row.active ? 'true' : undefined"
            >
              <span class="text-sm text-gray-700">
                儲蓄率 {{ Math.round(row.rate * 100) }}%
              </span>
              <span class="text-2xl font-bold">{{ row.yearsText }}</span>
            </li>
          </ul>
        </div>
      </section>

      <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-bold">怎麼算的？</h2>
        <div class="grid gap-6 md:grid-cols-3">
          <div
            v-for="(step, index) in steps"
            :key="step.title"
            class="bg-cream-peach flex flex-col gap-2.5 p-7"
          >
            <h3 class="text-lg font-bold">{{ index + 1 }}. {{ step.title }}</h3>
            <p class="leading-loose text-gray-700">{{ step.desc }}</p>
          </div>
        </div>
        <p class="text-sm text-gray-600">
          此試算假設收入、支出及投資每月固定，未計入投資報酬波動、通膨與稅費，不構成投資建議。
        </p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SavingRateInput } from '~/composables/useSavingRateCalculator'
import { yearsToFire } from '~/composables/useSavingRateCalculator'

interface FieldConfig {
  key: keyof SavingRateInput
  label: string
  help: string
}

interface Preset {
  label: string
  value: SavingRateInput
}

useHead({
  title: 'Fire Life - 個人儲蓄率計算機',
  htmlAttrs: {
    lang: 'zh-TW',
  },
  meta: [
    {
      name: 'description',
      content:
        '免費個人儲蓄率計算機：輸入每月收入、生活支出與投資金額，算出總儲蓄率、現金儲蓄率，以及達成財務自由所需年數。',
    },
    {
      name: 'keywords',
      content: '儲蓄率, 儲蓄率計算機, 存錢, FIRE, 財務自由, Fire Life',
    },
    { property: 'og:title', content: 'Fire Life - 個人儲蓄率計算機' },
    {
      property: 'og:description',
      content: '算出你的儲蓄率，以及它讓財務自由提早多少年。',
    },
    { property: 'og:type', content: 'website' },
    {
      property: 'og:url',
      content: 'https://firelifedev.com/tools/saving-rate',
    },
  ],
  link: [
    { rel: 'canonical', href: 'https://firelifedev.com/tools/saving-rate' },
  ],
})

const { form, result } = useSavingRateCalculator()

const fields: FieldConfig[] = [
  {
    key: 'income',
    label: '每月收入（稅後）',
    help: '薪資、獎金平均後實際入帳的金額',
  },
  {
    key: 'expense',
    label: '每月生活支出',
    help: '房租、餐費、交通、保險等，不含投資',
  },
  {
    key: 'invest',
    label: '每月投資金額（選填）',
    help: '定期定額、存股等，從結餘中撥出的部分',
  },
]

const presets: Preset[] = [
  {
    label: '小資族 4 萬',
    value: { income: 40000, expense: 30000, invest: 5000 },
  },
  {
    label: '雙薪 12 萬',
    value: { income: 120000, expense: 70000, invest: 30000 },
  },
  {
    label: '極簡 FIRE',
    value: { income: 80000, expense: 30000, invest: 40000 },
  },
]

const applyPreset = (value: SavingRateInput) => {
  Object.assign(form, value)
}

const steps = [
  {
    title: '總儲蓄率',
    desc: '（收入 − 生活支出）÷ 收入。投資是存下來的錢的一部分，所以算在儲蓄裡。',
  },
  {
    title: '現金儲蓄率',
    desc: '（收入 − 支出 − 投資）÷ 收入，代表每月留在帳戶裡的現金比例。',
  },
  {
    title: 'FIRE 年數',
    desc: '每年存下的錢以 5% 複利成長，直到達到年支出的 25 倍所需的年數。',
  },
]

const FIRE_TABLE_RATES = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6]

const formatter = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 0 })
const formatMoney = (value: number): string => `NT$ ${formatter.format(value)}`
const formatRate = (rate: number): string =>
  result.value.income > 0 ? `${(rate * 100).toFixed(1)}%` : '—'
const formatYears = (years: number | null): string => {
  if (years === null) return '—'
  if (years === 0) return '已達成'
  return `${years} 年`
}

const level = computed(() => {
  const { income, totalRate } = result.value
  if (income <= 0) return null
  if (totalRate >= 0.5) return { label: '超級存錢力', class: 'bg-[#b8e0c2]' }
  if (totalRate >= 0.3)
    return { label: 'FIRE 進行中', class: 'bg-orange-light' }
  if (totalRate >= 0.1) return { label: '穩健起步', class: 'bg-[#f3e3d3]' }
  return { label: '需要調整', class: 'bg-[#f5b8a8]' }
})

const segments = computed(() => {
  const { income, expense, invest, cash } = result.value
  const base = Math.max(income, expense + invest, 1)
  const toWidth = (value: number) => `${(Math.max(0, value) / base) * 100}%`
  const toPercent = (value: number) =>
    income > 0 ? `${((value / income) * 100).toFixed(1)}%` : '—'

  return [
    {
      label: '生活支出',
      color: 'bg-[#8c827a]',
      width: toWidth(expense),
      percent: toPercent(expense),
    },
    {
      label: '投資',
      color: 'bg-orange-accent',
      width: toWidth(invest),
      percent: toPercent(invest),
    },
    {
      label: '現金儲蓄',
      color: 'bg-orange-light',
      width: toWidth(cash),
      percent: toPercent(cash),
    },
  ]
})

const barLabel = computed(
  () =>
    `收入分配：${segments.value
      .map(segment => `${segment.label} ${segment.percent}`)
      .join('、')}`,
)

const stats = computed(() => [
  {
    label: '每月可累積資產',
    value: formatMoney(result.value.saved),
    note: '收入 − 生活支出',
  },
  {
    label: '現金儲蓄率',
    value: formatRate(result.value.cashRate),
    note: '不含投資投入',
  },
  {
    label: '每月現金結餘',
    value: formatMoney(result.value.cash),
    note: '收入 − 支出 − 投資',
  },
  {
    label: '一年累積資產',
    value: formatMoney(result.value.yearly),
    note: '假設每月固定，未計報酬',
  },
])

const fireYearsText = computed(() => {
  const years = result.value.fireYears
  if (years === null) return '—'
  if (years === 0) return '已達成'
  return `約 ${years} 年`
})

const fireTable = computed(() => {
  const { income, totalRate } = result.value
  const nearest = FIRE_TABLE_RATES.reduce((prev, rate) =>
    Math.abs(rate - totalRate) < Math.abs(prev - totalRate) ? rate : prev,
  )

  return FIRE_TABLE_RATES.map(rate => ({
    rate,
    yearsText: formatYears(yearsToFire(rate)),
    active: income > 0 && rate === nearest,
  }))
})
</script>
