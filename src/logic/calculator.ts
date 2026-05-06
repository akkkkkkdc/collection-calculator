// 藏品推演核心计算逻辑

export interface InputParams {
  totalItems: number;
  gridMin: number;
  gridMax: number;
  whiteGreen: { totalGrid: number; avgGrid: number };
  blue: { count: number; avgGrid: number };
  purple: { avgGrid: number };
  gold: { avgGrid: number };
  red: { avgGrid: number };
}

export interface Plan {
  name: string;
  purple: number;
  gold: number;
  red: number;
  totalGrid: number;
  totalPrice: number;
  details: PlanDetail[];
  type: 'strict' | 'fallback';
  purpleB?: number;
  goldB?: number;
  redB?: number;
}

export interface PlanDetail {
  color: string;
  count: number;
  avgGrid: number;
  totalGrid: number;
  unitPrice: number;
}

const PURPLE_PRICE = 0;
const GOLD_PRICE = 30000;
const RED_PRICE = 150000;
const GRID_FEE = 1000;

// 严格公式：k-0.1 < b ≤ k
export function validateStrict(a: number, n: number): { valid: boolean; b: number; k: number } {
  const b = a * n;
  const k = Math.round(b);
  if (k - 0.1 < b && b <= k) {
    return { valid: true, b, k };
  }
  return { valid: false, b, k };
}

// 宽松公式：k-0.1 < b < k+0.1
export function validateFallback(a: number, n: number): { valid: boolean; b: number; k: number } {
  const b = a * n;
  const k = Math.round(b);
  if (k - 0.1 < b && b < k + 0.1) {
    return { valid: true, b, k };
  }
  return { valid: false, b, k };
}

// 枚举严格合法的n值
export function enumerateStrict(a: number): number[] {
  const results: number[] = [];
  for (let n = 1; n < 40; n++) {
    if (validateStrict(a, n).valid) results.push(n);
  }
  return results;
}

// 枚举宽松合法的n值（已排除严格）
export function enumerateFallback(a: number): number[] {
  const results: number[] = [];
  for (let n = 1; n < 40; n++) {
    const strict = validateStrict(a, n);
    if (!strict.valid) {
      const fb = validateFallback(a, n);
      if (fb.valid) results.push(n);
    }
  }
  return results;
}

// 白绿数量计算
export function calcWhiteGreenCount(totalGrid: number, avgGrid: number): number {
  return Math.round(totalGrid / avgGrid);
}

// 方案详情生成
function generateDetails(params: InputParams, purple: number, gold: number, red: number): PlanDetail[] {
  const whiteGreenCount = calcWhiteGreenCount(params.whiteGreen.totalGrid, params.whiteGreen.avgGrid);
  const whiteGreenGrid = params.whiteGreen.avgGrid * whiteGreenCount;
  const blueGrid = params.blue.avgGrid * params.blue.count;
  const purpleGrid = params.purple.avgGrid * purple;
  const goldGrid = params.gold.avgGrid * gold;
  const redGrid = params.red.avgGrid * red;

  return [
    { color: '白绿', count: whiteGreenCount, avgGrid: params.whiteGreen.avgGrid, totalGrid: Math.round(whiteGreenGrid * 100) / 100, unitPrice: 0 },
    { color: '蓝', count: params.blue.count, avgGrid: params.blue.avgGrid, totalGrid: Math.round(blueGrid * 100) / 100, unitPrice: 0 },
    { color: '紫', count: purple, avgGrid: params.purple.avgGrid, totalGrid: Math.round(purpleGrid * 100) / 100, unitPrice: PURPLE_PRICE },
    { color: '金', count: gold, avgGrid: params.gold.avgGrid, totalGrid: Math.round(goldGrid * 100) / 100, unitPrice: GOLD_PRICE },
    { color: '红', count: red, avgGrid: params.red.avgGrid, totalGrid: Math.round(redGrid * 100) / 100, unitPrice: RED_PRICE },
  ];
}

// 单方案验证辅助
function validateColor(a: number, n: number): { strict: boolean; fallback: boolean; b: number; k: number } {
  const strict = validateStrict(a, n);
  const fb = validateFallback(a, n);
  return { strict: strict.valid, fallback: fb.valid, b: strict.b, k: strict.k };
}

// 核心计算函数
export function calculatePlans(params: InputParams): { strict: Plan[]; fallback: Plan[] } {
  const whiteGreenCount = calcWhiteGreenCount(params.whiteGreen.totalGrid, params.whiteGreen.avgGrid);
  const blueGrid = params.blue.avgGrid * params.blue.count;

  // 紫、金的严格n值
  const purpleStrict = enumerateStrict(params.purple.avgGrid);
  const goldStrict = enumerateStrict(params.gold.avgGrid);

  // 紫、金的宽松n值（不在严格里的）
  const purpleFallback = enumerateFallback(params.purple.avgGrid);
  const goldFallback = enumerateFallback(params.gold.avgGrid);

  const strictPlans: Plan[] = [];
  const fallbackPlans: Plan[] = [];
  const planNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  let strictIdx = 0;
  let fallbackIdx = 0;

  function calcTotalGrid(purple: number, gold: number, red: number): number {
    const wgGrid = params.whiteGreen.avgGrid * whiteGreenCount;
    return wgGrid + blueGrid + params.purple.avgGrid * purple + params.gold.avgGrid * gold + params.red.avgGrid * red;
  }

  function makePlan(purple: number, gold: number, red: number, type: 'strict' | 'fallback'): Plan {
    const totalGrid = calcTotalGrid(purple, gold, red);
    const totalPrice = purple * PURPLE_PRICE + gold * GOLD_PRICE + red * RED_PRICE + Math.round(totalGrid) * GRID_FEE;
    const details = generateDetails(params, purple, gold, red);
    const purpleInfo = validateColor(params.purple.avgGrid, purple);
    const goldInfo = validateColor(params.gold.avgGrid, gold);
    const redInfo = validateColor(params.red.avgGrid, red);
    return {
      name: '',
      purple,
      gold,
      red,
      totalGrid: Math.round(totalGrid * 100) / 100,
      totalPrice,
      details,
      type,
      purpleB: Math.round(purpleInfo.b * 100) / 100,
      goldB: Math.round(goldInfo.b * 100) / 100,
      redB: Math.round(redInfo.b * 100) / 100,
    };
  }

  // 严格组合：紫、金、红都必须是严格公式
  for (const purple of purpleStrict) {
    for (const gold of goldStrict) {
      const remaining = params.totalItems - whiteGreenCount - params.blue.count - purple - gold;
      if (remaining < 0) continue;
      // 红也必须满足严格公式，否则跳过
      const redStrict = validateStrict(params.red.avgGrid, remaining);
      if (!redStrict.valid) continue;
      const totalGrid = calcTotalGrid(purple, gold, remaining);
      if (totalGrid < params.gridMin || totalGrid > params.gridMax) continue;
      const plan = makePlan(purple, gold, remaining, 'strict');
      plan.name = planNames[strictIdx] || `${strictIdx + 1}`;
      strictPlans.push(plan);
      strictIdx++;
    }
  }

  // 宽松组合（只考虑宽松n值）
  for (const purple of purpleFallback) {
    for (const gold of goldFallback) {
      const remaining = params.totalItems - whiteGreenCount - params.blue.count - purple - gold;
      if (remaining < 0) continue;
      const red = remaining;
      // 检查红是否宽松
      const redFb = validateFallback(params.red.avgGrid, red);
      if (!redFb.valid) continue;
      const totalGrid = calcTotalGrid(purple, gold, red);
      if (totalGrid < params.gridMin || totalGrid > params.gridMax) continue;
      const plan = makePlan(purple, gold, red, 'fallback');
      plan.name = planNames[fallbackIdx] || `${fallbackIdx + 1}`;
      fallbackPlans.push(plan);
      fallbackIdx++;
    }
  }

  return { strict: strictPlans, fallback: fallbackPlans };
}
