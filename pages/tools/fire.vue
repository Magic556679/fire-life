<template>
  <div>
    <section class="bg-cream-peach px-6 pt-10 pb-12">
      <div class="mx-auto flex max-w-5xl flex-col gap-4">
        <nav aria-label="麵包屑" class="flex gap-2 text-sm text-gray-600">
          <NuxtLink to="/tools" class="hover:text-gray-900">小工具</NuxtLink>
          <span aria-hidden="true">/</span>
          <span class="text-gray-900">FIRE 計算機</span>
        </nav>
        <h1 class="text-3xl font-bold md:text-4xl">FIRE 財務自由計算機</h1>
        <p class="max-w-2xl leading-loose text-gray-700 md:text-lg">
          填入你的年齡、每月存款與目前資產，算出需要多少錢才能不靠薪水生活，以及大約幾歲可以達成。
        </p>
      </div>
    </section>

    <div class="mx-auto flex max-w-5xl flex-col gap-12 px-6 py-12">
      <div class="flex flex-col items-start gap-8 lg:flex-row">
        <form
          aria-label="試算條件"
          class="flex w-full flex-col gap-7 bg-white p-8 shadow-lg lg:w-2/5"
          @submit.prevent
        >
          <fieldset
            v-for="group in fieldGroups"
            :key="group.title"
            class="flex flex-col gap-4"
          >
            <legend
              class="mb-3 text-sm font-bold tracking-[0.16em] text-[#8a4a1c]"
            >
              {{ group.title }}
            </legend>
            <UFormField
              v-for="field in group.fields"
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
                class="w-full"
                :step="field.step"
              >
                <template v-if="field.isMoney" #leading>
                  <span class="text-sm text-gray-600">NT$</span>
                </template>
                <template #trailing>
                  <span class="text-sm text-gray-600">{{ field.unit }}</span>
                </template>
              </UInput>
            </UFormField>
          </fieldset>
        </form>

        <section
          aria-label="試算結果"
          aria-live="polite"
          class="flex w-full min-w-0 flex-col gap-6 lg:w-3/5"
        >
          <div class="flex flex-col gap-2 bg-[#1f1b18] p-9 text-white">
            <span class="text-[#e6ddd5]">你的 FIRE 目標金額</span>
            <span
              class="text-orange-light text-4xl font-bold break-all md:text-5xl"
            >
              NT$ {{ formatMoney(result.target) }}
            </span>
            <span class="text-sm text-[#e6ddd5]">
              = 每年支出 NT$ {{ formatMoney(result.yearlyExpense) }} ÷
              安全提領率 {{ form.withdrawalRate || 0 }}%
            </span>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="bg-cream-peach flex flex-col gap-1.5 p-6">
              <span class="text-sm text-gray-600">預估達成年齡</span>
              <span class="text-2xl font-bold md:text-3xl">
                {{ fireAgeText }}
              </span>
            </div>
            <div class="bg-cream-peach flex flex-col gap-1.5 p-6">
              <span class="text-sm text-gray-600">距離達成還要</span>
              <span class="text-2xl font-bold md:text-3xl">
                {{ yearsText }}
              </span>
            </div>
          </div>

          <div class="flex flex-col gap-2.5">
            <div class="flex justify-between gap-4">
              <span class="font-medium">目前進度</span>
              <span>
                NT$ {{ formatMoney(result.currentTotal) }}（{{
                  result.progress.toFixed(1)
                }}%）
              </span>
            </div>
            <div
              class="h-3.5 bg-gray-100"
              role="progressbar"
              aria-label="目前資產佔 FIRE 目標的比例"
              aria-valuemin="0"
              aria-valuemax="100"
              :aria-valuenow="Math.round(result.progress)"
            >
              <div
                class="bg-orange-accent h-full"
                :style="{ width: `${result.progress}%` }"
              />
            </div>
          </div>

          <ToolsFireChart :series="result.series" :target="result.target" />
        </section>
      </div>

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
          試算結果僅供參考，未計入通膨、稅費與市場波動，不構成投資建議。
        </p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FireInput } from '~/composables/useFireCalculator'
import { FIRE_MAX_YEARS } from '~/composables/useFireCalculator'

interface FieldConfig {
  key: keyof FireInput
  label: string
  unit: string
  step: number
  isMoney?: boolean
  help?: string
}

interface FieldGroup {
  title: string
  fields: FieldConfig[]
}

useHead({
  title: 'Fire Life - FIRE 財務自由計算機',
  htmlAttrs: {
    lang: 'zh-TW',
  },
  meta: [
    {
      name: 'description',
      content:
        '免費 FIRE 財務自由計算機：輸入年齡、每月存款、股票資產與生活支出，算出財務自由目標金額與預估達成年齡。',
    },
    {
      name: 'keywords',
      content: 'FIRE, 財務自由, 提早退休, 4% 法則, 退休計算機, Fire Life',
    },
    { property: 'og:title', content: 'Fire Life - FIRE 財務自由計算機' },
    {
      property: 'og:description',
      content: '算出你需要多少錢才能財務自由，以及大約幾歲可以達成。',
    },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: 'https://firelifedev.com/tools/fire' },
  ],
  link: [{ rel: 'canonical', href: 'https://firelifedev.com/tools/fire' }],
})

const { form, result } = useFireCalculator()

const fieldGroups: FieldGroup[] = [
  {
    title: '關於你',
    fields: [
      { key: 'age', label: '目前年齡', unit: '歲', step: 1 },
      {
        key: 'monthlySaving',
        label: '每月可存金額',
        unit: '元',
        step: 1000,
        isMoney: true,
        help: '每月扣掉生活費後，可以拿去投資的錢',
      },
    ],
  },
  {
    title: '目前資產',
    fields: [
      {
        key: 'stockAssets',
        label: '股票資產',
        unit: '元',
        step: 10000,
        isMoney: true,
        help: '股票、ETF 等投資部位的現值',
      },
      {
        key: 'cashAssets',
        label: '現金存款',
        unit: '元',
        step: 10000,
        isMoney: true,
      },
    ],
  },
  {
    title: '財務自由後',
    fields: [
      {
        key: 'monthlyExpense',
        label: '每月生活支出',
        unit: '元',
        step: 1000,
        isMoney: true,
        help: '退休後每個月預計要花的錢',
      },
      { key: 'annualReturn', label: '預期年報酬率', unit: '%', step: 0.5 },
      {
        key: 'withdrawalRate',
        label: '安全提領率',
        unit: '%',
        step: 0.5,
        help: '常見設定為 4%',
      },
    ],
  },
]

const steps = [
  {
    title: 'FIRE 目標金額',
    desc: '每月生活支出 × 12 ÷ 安全提領率。以 4% 為例，就是年支出的 25 倍。',
  },
  {
    title: '逐年模擬資產',
    desc: '股票每年依預期報酬率成長，再加上一整年的存款；現金不計報酬。',
  },
  {
    title: '達成年齡',
    desc: '總資產第一次超過目標金額的那一年，就是預估可以財務自由的年齡。',
  },
]

const formatter = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 0 })
const formatMoney = (value: number): string => formatter.format(value)

const fireAgeText = computed(() => {
  const { target, reached, fireAge } = result.value
  if (target <= 0) return '—'
  if (!reached) return `超過 ${fireAge} 歲`
  return `${fireAge} 歲`
})

const yearsText = computed(() => {
  const { target, reached, years } = result.value
  if (target <= 0) return '—'
  if (!reached) return `${FIRE_MAX_YEARS} 年以上`
  if (years === 0) return '已達成'
  return `${years} 年`
})
</script>
