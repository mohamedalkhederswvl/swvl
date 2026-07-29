/**
 * 💰 Financial Data Service — خدمة البيانات المالية الحقيقية
 * 
 * يوفر بيانات مالية حقيقية من مصادر مجانية متاحة
 * لتحسين مصداقية التوقعات المالية في دراسات الجدوى
 */

import { SECTOR_BENCHMARKS, MACRO_ECONOMIC, STARTUP_BENCHMARKS } from './saudiMarketBenchmarks.js';

// ═══════════════════════════════════════════════════════════
// 1. مصادر البيانات المجانية
// ═══════════════════════════════════════════════════════════

const FREE_DATA_SOURCES = {
  // بيانات اقتصادية عامة (مجانية)
  worldBank: {
    baseUrl: 'https://api.worldbank.org/v2',
    endpoints: {
      gdp: '/country/SAU/indicator/NY.GDP.MKTP.CD',
      inflation: '/country/SAU/Indicator/FP.CPI.TOTL.ZG',
      unemployment: '/country/SAU/Indicator/SL.UEM.TOTL.ZS',
      population: '/country/SAU/Indicator/SP.POP.TOTL',
    },
    rateLimit: '1000/ساعة',
    cost: 'مجاني',
  },
  
  // بيانات أسعار الصرف (مجانية)
  exchangerate: {
    baseUrl: 'https://api.exchangerate-api.com/v4/latest',
    endpoints: {
      rates: '/SAR',
    },
    rateLimit: '1500/شهر',
    cost: 'مجاني',
  },
  
  // بيانات تداول (مجانية جزئياً)
  tadawul: {
    baseUrl: 'https://www.saudiexchange.sa/api',
    note: 'يحتاج تسجيل مجاني',
    cost: 'مجاني مع التسجيل',
  },
};

// ═══════════════════════════════════════════════════════════
// 2. دوال جلب البيانات
// ═══════════════════════════════════════════════════════════

/**
 * يحصل على بيانات اقتصادية عامة من Bank World
 */
export async function fetchWorldBankData(indicator, years = 5) {
  try {
    const url = `${FREE_DATA_SOURCES.worldBank.baseUrl}/country/SAU/indicator/${indicator}?format=json&per_page=${years}&date=2020:2025`;
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    
    const data = await response.json();
    if (data?.[1]) {
      return data[1].map(item => ({
        year: item.date,
        value: item.value,
        indicator: indicator,
      }));
    }
  } catch {
    // Fallback to local data
  }
  return null;
}

/**
 * يحصل على أسعار الصرف
 */
export async function fetchExchangeRates() {
  try {
    const url = `${FREE_DATA_SOURCES.exchangerate.baseUrl}/SAR`;
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    
    const data = await response.json();
    return {
      USD: data.rates?.USD || 0.2667,
      EUR: data.rates?.EUR || 0.245,
      GBP: data.rates?.GBP || 0.21,
      CNY: data.rates?.CNY || 1.93,
      lastUpdate: data.date,
    };
  } catch {
    return { USD: 0.2667, EUR: 0.245, GBP: 0.21, CNY: 1.93, lastUpdate: 'fallback' };
  }
}

/**
 * يحصل على بيانات_sector محددة
 */
export async function fetchSectorData(sectorId) {
  const sectorData = SECTOR_BENCHMARKS[sectorId];
  if (!sectorData) return null;
  
  // محاولة جلب بيانات حية إن أمكن
  let liveData = null;
  try {
    // محاولة جلب بيانات من World Bank
    const gdpData = await fetchWorldBankData('NY.GDP.MKTP.CD', 3);
    if (gdpData?.length > 0) {
      liveData = {
        gdpGrowth: gdpData[0]?.value ? `${((gdpData[0].value - gdpData[1]?.value) / gdpData[1]?.value * 100).toFixed(1)}%` : null,
        source: 'World Bank API',
      };
    }
  } catch {
    // Use local data
  }
  
  return {
    ...sectorData,
    liveData,
    lastUpdated: new Date().toISOString(),
    dataQuality: liveData ? 'live' : 'curated',
  };
}

// ═══════════════════════════════════════════════════════════
// 3. نماذج بيانات مالية جاهزة
// ═══════════════════════════════════════════════════════════

/**
 * يولد نموذج توقعات مالية لمشروع SaaS
 */
export function generateSaaSFinancialModel(projectData) {
  const { 
    avgPrice = 249, // سعر الاشتراك الشهري
    growthRate = 0.15, // نمو العملاء الشهري
    churnRate = 0.05, // معدل التوقف الشهري
    initialCustomers = 50,
    years = 5,
  } = projectData || {};
  
  const months = years * 12;
  const projections = [];
  let customers = initialCustomers;
  let mrr = 0;
  
  for (let month = 1; month <= months; month++) {
    // نمو العملاء الجدد
    const newCustomers = Math.floor(customers * growthRate);
    // فقدان العملاء
    const churnedCustomers = Math.floor(customers * churnRate);
    customers = customers + newCustomers - churnedCustomers;
    
    // حساب الإيرادات
    mrr = customers * avgPrice;
    const arr = mrr * 12;
    
    // حساب التكاليف (تقديري)
    const cogs = mrr * 0.15; // 15% من الإيرادات
    const opex = mrr * 0.40; // 40% من الإيرادات
    const grossProfit = mrr - cogs;
    const netIncome = grossProfit - opex;
    
    if (month % 12 === 0) { // تقرير سنوي
      projections.push({
        year: month / 12,
        month,
        customers: Math.round(customers),
        newCustomers,
        churnedCustomers,
        mrr: Math.round(mrr),
        arr: Math.round(arr),
        cogs: Math.round(cogs * 12),
        opex: Math.round(opex * 12),
        grossProfit: Math.round(grossProfit * 12),
        netIncome: Math.round(netIncome * 12),
        grossMargin: ((grossProfit / mrr) * 100).toFixed(1),
        netMargin: ((netIncome / mrr) * 100).toFixed(1),
        ltv: avgPrice / churnRate,
        cac: avgPrice * 3, // تقدير CAC
        ltvCacRatio: (avgPrice / churnRate) / (avgPrice * 3),
      });
    }
  }
  
  return projections;
}

/**
 * يولد نموذج توقعات مالية لمشروع تجزئة
 */
export function generateRetailFinancialModel(projectData) {
  const {
    avgOrderValue = 200,
    ordersPerDay = 30,
    growthRate = 0.08,
    years = 5,
  } = projectData || {};
  
  const projections = [];
  let dailyOrders = ordersPerDay;
  
  for (let year = 1; year <= years; year++) {
    const monthlyOrders = dailyOrders * 30;
    const revenue = monthlyOrders * avgOrderValue;
    const cogs = revenue * 0.55; // 55% تكلفة البضاعة
    const opex = revenue * 0.25; // 25% مصاريف تشغيل
    const grossProfit = revenue - cogs;
    const netIncome = grossProfit - opex;
    
    projections.push({
      year,
      dailyOrders: Math.round(dailyOrders),
      monthlyOrders: Math.round(monthlyOrders),
      revenue: Math.round(revenue),
      cogs: Math.round(cogs),
      opex: Math.round(opex),
      grossProfit: Math.round(grossProfit),
      netIncome: Math.round(netIncome),
      grossMargin: ((grossProfit / revenue) * 100).toFixed(1),
      netMargin: ((netIncome / revenue) * 100).toFixed(1),
    });
    
    dailyOrders = dailyOrders * (1 + growthRate);
  }
  
  return projections;
}

/**
 * يولد نموذج توقعات مالية لمشروع خدمة
 */
export function generateServiceFinancialModel(projectData) {
  const {
    avgServicePrice = 500,
    servicesPerDay = 10,
    growthRate = 0.10,
    years = 5,
  } = projectData || {};
  
  const projections = [];
  let dailyServices = servicesPerDay;
  
  for (let year = 1; year <= years; year++) {
    const monthlyServices = dailyServices * 30;
    const revenue = monthlyServices * avgServicePrice;
    const cogs = revenue * 0.30; // 30% تكلفة الخدمة
    const opex = revenue * 0.35; // 35% مصاريف تشغيل
    const grossProfit = revenue - cogs;
    const netIncome = grossProfit - opex;
    
    projections.push({
      year,
      dailyServices: Math.round(dailyServices),
      monthlyServices: Math.round(monthlyServices),
      revenue: Math.round(revenue),
      cogs: Math.round(cogs),
      opex: Math.round(opex),
      grossProfit: Math.round(grossProfit),
      netIncome: Math.round(netIncome),
      grossMargin: ((grossProfit / revenue) * 100).toFixed(1),
      netMargin: ((netIncome / revenue) * 100).toFixed(1),
    });
    
    dailyServices = dailyServices * (1 + growthRate);
  }
  
  return projections;
}

// ═══════════════════════════════════════════════════════════
// 4. دوال تحليل الأداء
// ═══════════════════════════════════════════════════════════

/**
 * يحسب نقطة التعادل (Break-even)
 */
export function calculateBreakEven(fixedCosts, variableCostPerUnit, pricePerUnit) {
  const contributionMargin = pricePerUnit - variableCostPerUnit;
  if (contributionMargin <= 0) return null;
  
  const breakEvenUnits = Math.ceil(fixedCosts / contributionMargin);
  const breakEvenRevenue = breakEvenUnits * pricePerUnit;
  
  return {
    units: breakEvenUnits,
    revenue: breakEvenRevenue,
    contributionMargin,
    contributionMarginPercent: ((contributionMargin / pricePerUnit) * 100).toFixed(1),
  };
}

/**
 * يحسب ROI
 */
export function calculateROI(investment, returns, years) {
  const totalReturns = returns * years;
  const roi = ((totalReturns - investment) / investment) * 100;
  const annualROI = roi / years;
  
  return {
    totalROI: roi.toFixed(1),
    annualROI: annualROI.toFixed(1),
    paybackPeriod: investment / returns,
    netProfit: totalReturns - investment,
  };
}

/**
 * يحسب TCO (التكلفة الإجمالية للملكية)
 */
export function calculateTCO(components) {
  let total = 0;
  const breakdown = [];
  
  components.forEach(comp => {
    const annualCost = comp.monthly ? comp.monthly * 12 : comp.annual || 0;
    total += annualCost;
    breakdown.push({
      name: comp.name,
      annualCost,
      monthlyCost: comp.monthly || annualCost / 12,
    });
  });
  
  return {
    total,
    breakdown,
    monthly: Math.round(total / 12),
  };
}

export default {
  FREE_DATA_SOURCES,
  fetchWorldBankData,
  fetchExchangeRates,
  fetchSectorData,
  generateSaaSFinancialModel,
  generateRetailFinancialModel,
  generateServiceFinancialModel,
  calculateBreakEven,
  calculateROI,
  calculateTCO,
};
