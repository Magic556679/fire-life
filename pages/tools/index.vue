<template>
  <div>
    <section class="bg-cream-peach px-6 pt-20 pb-16">
      <div class="mx-auto flex max-w-5xl flex-col gap-5">
        <p class="text-sm font-bold tracking-[0.24em] text-[#8a4a1c]">TOOLS</p>
        <h1 class="text-4xl font-bold md:text-5xl">理財小工具</h1>
        <p class="max-w-2xl leading-loose text-gray-700 md:text-lg">
          把「財務自由」從口號變成數字。輸入你的年齡、存款與資產，馬上知道離目標還有多遠。
        </p>
      </div>
    </section>

    <div class="mx-auto flex max-w-5xl flex-col gap-10 px-6 pt-12 pb-24">
      <div role="group" aria-label="工具分類" class="flex flex-wrap gap-3">
        <UButton
          v-for="category in categories"
          :key="category.id"
          size="lg"
          class="cursor-pointer"
          :color="selectedCategory === category.id ? 'primary' : 'neutral'"
          :variant="selectedCategory === category.id ? 'solid' : 'outline'"
          :aria-pressed="selectedCategory === category.id"
          @click="selectCategory(category.id)"
        >
          {{ category.label }}
        </UButton>
      </div>

      <article
        v-if="showFeatured"
        class="flex flex-col bg-white shadow-lg md:flex-row"
      >
        <div class="flex flex-1 flex-col justify-center gap-5 p-8 md:p-12">
          <div class="flex items-center gap-2.5 text-sm">
            <span class="bg-orange-light px-3 py-1 font-bold">熱門</span>
            <span class="text-gray-600">財務自由</span>
          </div>
          <h2 class="text-3xl font-bold">FIRE 財務自由計算機</h2>
          <p class="leading-loose text-gray-700">
            輸入目前年齡、每月可存金額、股票資產與生活支出，算出你需要多少錢才能財務自由，以及幾歲可以達成。
          </p>
          <ul class="list-disc pl-5 leading-loose text-gray-700">
            <li>依 4% 法則換算 FIRE 目標金額</li>
            <li>逐年模擬股票資產成長</li>
            <li>預估達成年齡與目前進度</li>
          </ul>
          <div>
            <UButton
              to="/tools/fire"
              size="xl"
              trailing-icon="i-lucide-arrow-right"
              class="font-bold"
            >
              開始試算
            </UButton>
          </div>
        </div>

        <div
          class="bg-cream-peach flex flex-1 flex-col justify-center gap-4 p-8 md:p-12"
        >
          <p class="text-sm font-bold tracking-[0.16em] text-[#8a4a1c]">
            試算範例
          </p>
          <div
            v-for="row in exampleRows"
            :key="row.label"
            class="flex justify-between border-b border-[#f0dcc8] pb-3"
          >
            <span class="text-gray-600">{{ row.label }}</span>
            <span class="font-medium">{{ row.value }}</span>
          </div>
          <div class="flex flex-col gap-1 pt-2">
            <span class="text-sm text-gray-600">FIRE 目標金額</span>
            <span class="text-3xl font-bold md:text-4xl">NT$ 12,000,000</span>
          </div>
        </div>
      </article>

      <section class="flex flex-col gap-6">
        <h2 class="text-2xl font-bold">更多工具</h2>
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="tool in filteredTools"
            :key="tool.title"
            class="flex flex-col gap-3.5 bg-white p-7 shadow-lg"
          >
            <div class="flex items-start justify-between">
              <span
                class="bg-cream-peach border-orange-light flex size-12 items-center justify-center border text-xl font-bold text-[#8a4a1c]"
                aria-hidden="true"
              >
                {{ tool.icon }}
              </span>
              <span
                v-if="!tool.to"
                class="bg-gray-100 px-2.5 py-1 text-xs text-gray-600"
              >
                即將推出
              </span>
            </div>
            <h3 class="text-lg font-bold">{{ tool.title }}</h3>
            <p class="leading-relaxed text-gray-700">{{ tool.desc }}</p>
            <div class="mt-auto flex items-center justify-between gap-3">
              <span class="text-sm text-gray-600">
                {{ categoryLabel[tool.category] }}
              </span>
              <UButton
                v-if="tool.to"
                :to="tool.to"
                variant="link"
                color="neutral"
                trailing-icon="i-lucide-arrow-right"
                class="px-0 font-bold"
              >
                開始試算
              </UButton>
            </div>
          </article>
        </div>
      </section>

      <section
        class="bg-cream-peach flex flex-col items-start justify-between gap-6 p-10 md:flex-row md:items-center"
      >
        <div class="flex flex-col gap-2">
          <h2 class="text-2xl font-bold">想要哪個工具？</h2>
          <p class="leading-relaxed text-gray-700">
            告訴我們你最常需要算的東西，我們會優先做出來。
          </p>
        </div>
        <UButton to="/contact" size="xl" color="neutral" variant="outline">
          許願新工具
        </UButton>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
type ToolCategory = 'fire' | 'invest' | 'life'
type CategoryFilter = 'all' | ToolCategory

interface Tool {
  icon: string
  title: string
  desc: string
  category: ToolCategory
  to?: string
}

useHead({
  title: 'Fire Life - 理財小工具',
  htmlAttrs: {
    lang: 'zh-TW',
  },
  meta: [
    {
      name: 'description',
      content:
        'Fire Life 理財小工具：FIRE 財務自由計算機等免費試算工具，把財務目標換成具體數字。',
    },
    {
      name: 'keywords',
      content: '理財工具, FIRE 計算機, 財務自由, 退休試算, Fire Life',
    },
    { property: 'og:title', content: 'Fire Life - 理財小工具' },
    {
      property: 'og:description',
      content: '把財務自由從口號變成數字，免費使用 Fire Life 理財小工具。',
    },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: 'https://firelifedev.com/tools' },
  ],
  link: [{ rel: 'canonical', href: 'https://firelifedev.com/tools' }],
})

const categoryLabel: Record<ToolCategory, string> = {
  fire: '財務自由',
  invest: '投資',
  life: '生活',
}

const categories: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'fire', label: categoryLabel.fire },
  { id: 'invest', label: categoryLabel.invest },
  { id: 'life', label: categoryLabel.life },
]

const tools: Tool[] = [
  {
    icon: '提',
    title: '4% 法則提領試算',
    desc: '模擬退休後每年提領，看資產能支撐多少年。',
    category: 'fire',
  },
  {
    icon: '儲',
    title: '儲蓄率計算機',
    desc: '算出你的儲蓄率，以及它讓退休提早幾年。',
    category: 'fire',
    to: '/tools/saving-rate',
  },
  {
    icon: '複',
    title: '複利計算機',
    desc: '本金加上每月投入，十年、二十年後會長成多少。',
    category: 'invest',
  },
  {
    icon: '息',
    title: '股息再投入試算',
    desc: '比較股息領出與再投入，長期資產差多少。',
    category: 'invest',
  },
  {
    icon: '漲',
    title: '通膨購買力換算',
    desc: '今天的一百萬，二十年後還值多少。',
    category: 'life',
  },
  {
    icon: '備',
    title: '緊急預備金試算',
    desc: '依每月固定支出，估算該準備幾個月的生活費。',
    category: 'life',
  },
]

const exampleRows = [
  { label: '每月生活支出', value: 'NT$ 40,000' },
  { label: '年支出', value: 'NT$ 480,000' },
  { label: '安全提領率', value: '4%' },
]

const selectedCategory = ref<CategoryFilter>('all')

const selectCategory = (id: CategoryFilter) => {
  selectedCategory.value = id
}

const showFeatured = computed(() =>
  ['all', 'fire'].includes(selectedCategory.value),
)

const filteredTools = computed(() =>
  selectedCategory.value === 'all'
    ? tools
    : tools.filter(tool => tool.category === selectedCategory.value),
)
</script>
