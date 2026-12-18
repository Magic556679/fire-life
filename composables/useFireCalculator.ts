export interface FireInput {
  age: number
  monthlySaving: number
  stockAssets: number
  cashAssets: number
  monthlyExpense: number
  annualReturn: number
  withdrawalRate: number
}

export interface FireYear {
  age: number
  stock: number
  cash: number
  total: number
}

export interface FireResult {
  target: number
  yearlyExpense: number
  currentTotal: number
  progress: number
  reached: boolean
  years: number
  fireAge: number
  series: FireYear[]
}

export const FIRE_MAX_YEARS = 60

const toPositive = (value: unknown): number => {
  const num = Number(value)
  return Number.isFinite(num) && num > 0 ? num : 0
}

/**
 * FIRE 試算
 * - 目標金額 = 每月支出 × 12 ÷ 安全提領率
 * - 每年把存款投入股票，股票依預期報酬率成長，現金不計報酬
 * - 總資產第一次超過目標的那一年即為達成年齡，最多模擬 FIRE_MAX_YEARS 年
 */
export const calculateFire = (input: FireInput): FireResult => {
  const age = toPositive(input.age)
  const monthlySaving = toPositive(input.monthlySaving)
  const cash = toPositive(input.cashAssets)
  const annualReturn = toPositive(input.annualReturn) / 100
  const withdrawalRate = toPositive(input.withdrawalRate) / 100

  const yearlyExpense = toPositive(input.monthlyExpense) * 12
  const target = withdrawalRate > 0 ? yearlyExpense / withdrawalRate : 0

  let stock = toPositive(input.stockAssets)
  let years = 0
  const series: FireYear[] = [{ age, stock, cash, total: stock + cash }]

  while (stock + cash < target && years < FIRE_MAX_YEARS) {
    stock = stock * (1 + annualReturn) + monthlySaving * 12
    years += 1
    series.push({ age: age + years, stock, cash, total: stock + cash })
  }

  const currentTotal = series[0]?.total ?? 0

  return {
    target,
    yearlyExpense,
    currentTotal,
    progress: target > 0 ? Math.min(100, (currentTotal / target) * 100) : 0,
    reached: target > 0 && stock + cash >= target,
    years,
    fireAge: age + years,
    series,
  }
}

export const useFireCalculator = () => {
  const form = reactive<FireInput>({
    age: 30,
    monthlySaving: 30000,
    stockAssets: 1500000,
    cashAssets: 500000,
    monthlyExpense: 40000,
    annualReturn: 6,
    withdrawalRate: 4,
  })

  const result = computed(() => calculateFire(form))

  return { form, result }
}
