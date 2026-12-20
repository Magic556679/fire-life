export interface SavingRateInput {
  income: number
  expense: number
  invest: number
}

export interface SavingRateResult {
  income: number
  expense: number
  invest: number
  /** 收入 − 生活支出（含投資的每月可累積資產） */
  saved: number
  /** 收入 − 生活支出 − 投資 */
  cash: number
  /** 一年累積資產（未計報酬） */
  yearly: number
  /** 總儲蓄率（0–1） */
  totalRate: number
  /** 現金儲蓄率（0–1） */
  cashRate: number
  /** 支出 + 投資 是否超過收入 */
  overspend: boolean
  /** 依總儲蓄率達成 FIRE 所需年數，null 代表無法達成 */
  fireYears: number | null
}

export const SAVING_RATE_RETURN = 0.05
export const SAVING_RATE_WITHDRAWAL = 0.04
export const SAVING_RATE_MAX_YEARS = 100

const toPositive = (value: unknown): number => {
  const num = Number(value)
  return Number.isFinite(num) && num > 0 ? num : 0
}

/**
 * 從零開始，以固定儲蓄率存錢並依年報酬複利成長，
 * 直到資產達到年支出 ÷ 提領率（4% 法則即 25 倍）所需年數。
 * 收入金額不影響結果，只看比例。
 */
export const yearsToFire = (rate: number): number | null => {
  if (rate <= 0) return null
  if (rate >= 1) return 0

  const target = (1 - rate) / SAVING_RATE_WITHDRAWAL
  let balance = 0
  let years = 0

  while (balance < target && years < SAVING_RATE_MAX_YEARS) {
    balance = balance * (1 + SAVING_RATE_RETURN) + rate
    years += 1
  }

  return balance >= target ? years : null
}

/**
 * 儲蓄率試算
 * - 每月可累積資產 = 收入 − 生活支出（投資是儲蓄的一部分）
 * - 現金結餘 = 收入 − 生活支出 − 投資
 */
export const calculateSavingRate = (
  input: SavingRateInput,
): SavingRateResult => {
  const income = toPositive(input.income)
  const expense = toPositive(input.expense)
  const invest = toPositive(input.invest)

  const saved = income - expense
  const cash = saved - invest
  const totalRate = income > 0 ? saved / income : 0
  const cashRate = income > 0 ? cash / income : 0

  return {
    income,
    expense,
    invest,
    saved,
    cash,
    yearly: saved * 12,
    totalRate,
    cashRate,
    overspend: cash < 0,
    fireYears: income > 0 ? yearsToFire(totalRate) : null,
  }
}

export const useSavingRateCalculator = () => {
  const form = reactive<SavingRateInput>({
    income: 60000,
    expense: 40000,
    invest: 10000,
  })

  const result = computed(() => calculateSavingRate(form))

  return { form, result }
}
