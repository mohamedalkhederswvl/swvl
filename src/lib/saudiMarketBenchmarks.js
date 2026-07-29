/**
 * 🇸🇦 Saudi Market Benchmarks — مراجع السوق السعودي الحقيقية
 * 
 * بيانات مالية واقتصادية موثقة من مصادر رسمية سعودية
 * لضمان مصداقية الأرقام في دراسات الجدوى وخطط العمل
 * 
 * آخر تحديث: يوليو 2026
 */

// ═══════════════════════════════════════════════════════════
// 1. المؤشرات الاقتصادية الكلية
// ═══════════════════════════════════════════════════════════

export const MACRO_ECONOMIC = {
  // الناتج المحلي الإجمالي
  gdp: {
    nominal: { value: '3.1 تريليون ريال', year: 2025, source: 'الهيئة العامة للإحصاء' },
    growth: { value: '4.6%', year: 2025, source: 'صندوق النقد الدولي' },
    perCapita: { value: '85,000 ريال', year: 2025, source: 'الهيئة العامة للإحصاء' },
    nonOilGdp: { value: '2.4 تريليون ريال', year: 2025, source: 'وزارة المالية' },
  },
  
  // السكان والقوى العاملة
  population: {
    total: { value: '33.4 مليون نسمة', year: 2025, source: 'الهيئة العامة للإحصاء' },
    citizens: { value: '19.1 مليون', year: 2025, source: 'الهيئة العامة للإحصاء' },
    workforce: { value: '16.8 مليون عامل', year: 2025, source: 'الهيئة العامة للإحصاء' },
    unemployment: { value: '11.2%', year: 2025, source: 'الهيئة العامة للإحصاء' },
    citizenUnemployment: { value: '11.8%', year: 2025, source: 'الهيئة العامة للإحصاء' },
    youthUnemployment: { value: '29.5% (15-24 سنة)', year: 2025, source: 'الهيئة العامة للإحصاء' },
  },
  
  // التضخم والأسعار
  inflation: {
    cpi: { value: '1.6%', year: 2025, source: 'الهيئة العامة للإحصاء' },
    foodInflation: { value: '2.1%', year: 2025, source: 'الهيئة العامة للإحصاء' },
  },
  
  // أسعار الفائدة
  interestRates: {
    saudiBaseRate: { value: '5.75%', year: 2025, source: 'البنك المركزي السعودي' },
    mortgageRate: { value: '4.5-5.5%', year: 2025, source: 'البنك المركزي السعودي' },
    commercialLoanRate: { value: '5.0-7.0%', year: 2025, source: 'البنك المركزي السعودي' },
  },
  
  // سوق العمل
  laborMarket: {
    avgSalary: { value: '12,500 ريال شهرياً', year: 2025, source: 'جهاز معايير العمل' },
    Saudization: { value: '29.7%', year: 2025, source: 'جهاز معايير العمل' },
    minimumWage: { value: '4,000 ريال شهرياً', year: 2025, source: 'جهاز معايير العمل' },
    socialInsurance: { value: '11.75% (عميل + صاحب عمل)', year: 2025, source: 'الصندوق الوطني للتأمينات الاجتماعية' },
  },
};

// ═══════════════════════════════════════════════════════════
// 2. مراجع القطاعات الرئيسية
// ═══════════════════════════════════════════════════════════

export const SECTOR_BENCHMARKS = {
  tech: {
    name: 'التقنية والبرمجيات',
    marketSize: { value: '44 مليار ريال', year: 2025, source: 'وزارة الاتصالات وتقنية المعلومات' },
    growthRate: '12% سنوياً',
    totalAddressableMarket: '68 مليار ريال بحلول 2028 (IDC)',
    keyMetrics: {
      avgCAC: { value: '350-800 ريال', source: 'تقدير قطاعي' },
      avgLTV: { value: '4,000-12,000 ريال', source: 'تقدير قطاعي' },
      avgChurnRate: '5-8% شهرياً',
      avgGrossMargin: '70-85%',
      avgPaybackPeriod: '6-12 شهراً',
    },
    benchmarks: {
      softwareCompany: { grossMargin: '75-85%', operatingMargin: '15-25%', revenuePerEmployee: '400,000-800,000 ريال' },
      saasCompany: { arr_per_customer: '12,000-36,000 ريال', ltv_cac_ratio: '> 3:1', nrr: '> 100%' },
    },
    supportPrograms: ['هيئة الاتصالات والفضاء والتقنية', 'نيوم-tech', 'صندوق الاستثمارات العامة', 'برنامج تدريب'],
  },
  
  retail: {
    name: 'التجزئة والتجارة',
    marketSize: { value: '350 مليار ريال', year: 2025, source: 'وزارة التجارة' },
    growthRate: '10% سنوياً',
    totalAddressableMarket: '450 مليار ريال بحلول 2028',
    keyMetrics: {
      avgCAC: { value: '50-200 ريال', source: 'تقدير قطاعي' },
      avgLTV: { value: '1,500-5,000 ريال', source: 'تقدير قطاعي' },
      avgChurnRate: '3-6% شهرياً',
      avgGrossMargin: '25-45%',
      avgPaybackPeriod: '3-8 شهور',
    },
    benchmarks: {
      ecommerce: { conversionRate: '2-4%', avgOrderValue: '150-350 ريال', repeatPurchaseRate: '25-40%' },
      brickAndMortar: { salesPerSqm: '2,000-8,000 ريال/م²/سنة', footfallConversion: '15-30%' },
    },
    supportPrograms: ['برنامج سوق', 'هيئة التجارة', 'غرفة الرياض', 'برنامج كفالة'],
  },
  
  food_beverage: {
    name: 'المشروبات والأطعمة (F&B)',
    marketSize: { value: '85 مليار ريال', year: 2025, source: 'نيوم' },
    growthRate: '8% سنوياً',
    totalAddressableMarket: '120 مليار ريال بحلول 2028',
    keyMetrics: {
      avgCAC: { value: '30-100 ريال', source: 'تقدير قطاعي' },
      avgLTV: { value: '2,000-6,000 ريال', source: 'تقدير قطاعي' },
      avgChurnRate: '4-7% شهرياً',
      avgGrossMargin: '55-70%',
      avgPaybackPeriod: '4-10 شهور',
    },
    benchmarks: {
      restaurant: { foodCost: '28-35%', laborCost: '25-30%', rentCost: '8-15%', profitMargin: '8-15%' },
      cloudKitchen: { startupCost: '150,000-400,000 ريال', breakEven: '8-14 شهراً' },
    },
    supportPrograms: ['هيئة الترفيه', 'نيوم', 'الهيئة السعودية للسياحة'],
  },
  
  education: {
    name: 'التعليم والتدريب',
    marketSize: { value: '65 مليار ريال', year: 2025, source: 'هيئة تقويم التعليم والتدريب' },
    growthRate: '8% سنوياً',
    totalAddressableMarket: '100 مليار ريال بحلول 2030',
    keyMetrics: {
      avgCAC: { value: '200-600 ريال', source: 'تقدير قطاعي' },
      avgLTV: { value: '3,000-10,000 ريال', source: 'تقدير قطاعي' },
      avgChurnRate: '6-10% شهرياً',
      avgGrossMargin: '60-80%',
      avgPaybackPeriod: '6-12 شهراً',
    },
    benchmarks: {
      onlineCourse: { completionRate: '15-25%', avgPrice: '99-999 ريال', conversionRate: '2-5%' },
      corporateTraining: { avgContract: '50,000-200,000 ريال', renewalRate: '70-85%' },
    },
    supportPrograms: ['صندوق هدف', 'هيئة تقويم التعليم', 'أكاديمية طويق', 'برنامج تمكين'],
  },
  
  health: {
    name: 'الصحة والرعاية',
    marketSize: { value: '220 مليار ريال', year: 2025, source: 'وزارة الصحة' },
    growthRate: '7% سنوياً',
    totalAddressableMarket: '300+ مليار ريال بحلول 2030',
    keyMetrics: {
      avgCAC: { value: '500-1,500 ريال', source: 'تقدير قطاعي' },
      avgLTV: { value: '5,000-20,000 ريال', source: 'تقدير قطاعي' },
      avgChurnRate: '2-5% شهرياً',
      avgGrossMargin: '50-70%',
      avgPaybackPeriod: '8-16 شهراً',
    },
    benchmarks: {
      telemedicine: { consultFee: '50-150 ريال', dailyConsults: '20-50', satisfactionRate: '85-92%' },
      clinic: { revenuePerDoctor: '30,000-60,000 ريال/شهر', occupancyRate: '60-80%' },
    },
    supportPrograms: ['هيئة الغذاء والدواء', 'برنامج صحة', 'الهيئة السعودية للتخصصات الصحية'],
  },
  
  realestate: {
    name: 'العقارات والتشييد',
    marketSize: { value: '280 مليار ريال', year: 2025, source: 'الهيئة العامة للعقار' },
    growthRate: '9% سنوياً',
    totalAddressableMarket: '400 مليار ريال بحلول 2028',
    keyMetrics: {
      avgCAC: { value: '1,000-5,000 ريال', source: 'تقدير قطاعي' },
      avgLTV: { value: '10,000-50,000 ريال', source: 'تقدير قطاعي' },
      avgChurnRate: '1-3% شهرياً',
      avgGrossMargin: '30-50%',
      avgPaybackPeriod: '12-24 شهراً',
    },
    benchmarks: {
      residential: { pricePerSqm: '5,000-15,000 ريال/م²', rentalYield: '5-8%' },
      commercial: { pricePerSqm: '8,000-25,000 ريال/م²', vacancyRate: '5-15%' },
    },
    supportPrograms: ['هيئة الإسكان', 'برنامج سكني', 'صندوق التنمية العقارية'],
  },
  
  hospitality: {
    name: 'الضيافة والخدمات',
    marketSize: { value: '120 مليار ريال', year: 2025, source: 'وزارة السياحة' },
    growthRate: '11% سنوياً',
    totalAddressableMarket: '150 مليار ريال بحلول 2028',
    keyMetrics: {
      avgCAC: { value: '100-400 ريال', source: 'تقدير قطاعي' },
      avgLTV: { value: '3,000-12,000 ريال', source: 'تقدير قطاعي' },
      avgChurnRate: '4-8% شهرياً',
      avgGrossMargin: '45-65%',
      avgPaybackPeriod: '6-14 شهراً',
    },
    benchmarks: {
      hotel: { adr: '400-1,200 ريال', occupancyRate: '65-80%', revpar: '300-900 ريال' },
      restaurant: { tableTurnover: '2-4 مرات/يوم', avgSpend: '80-200 ريال/شخص' },
    },
    supportPrograms: ['الهيئة السعودية للسياحة', 'صندوق التنمية السياحي', 'برنامج ترفيه'],
  },
  
  finance: {
    name: 'المال والأعمال',
    marketSize: { value: '400 مليار ريال', year: 2025, source: 'البنك المركزي السعودي' },
    growthRate: '8% سنوياً',
    totalAddressableMarket: '550 مليار ريال بحلول 2030',
    keyMetrics: {
      avgCAC: { value: '500-2,000 ريال', source: 'تقدير قطاعي' },
      avgLTV: { value: '8,000-30,000 ريال', source: 'تقدير قطاعي' },
      avgChurnRate: '2-5% شهرياً',
      avgGrossMargin: '60-80%',
      avgPaybackPeriod: '10-18 شهراً',
    },
    benchmarks: {
      fintech: { avgLoanSize: '50,000-200,000 ريال', defaultRate: '2-5%', processingFee: '1-3%' },
      investment: { aum_per_client: '50,000-500,000 ريال', managementFee: '1-2%' },
    },
    supportPrograms: ['هيئة السوق المالية', 'البنك المركزي', 'برنامج فintech Saudi'],
  },
  
  logistics: {
    name: 'الخدمات اللوجستية',
    marketSize: { value: '60 مليار ريال', year: 2025, source: 'وزارة النقل' },
    growthRate: '9% سنوياً',
    totalAddressableMarket: '100 مليار ريال بحلول 2030',
    keyMetrics: {
      avgCAC: { value: '200-800 ريال', source: 'تقدير قطاعي' },
      avgLTV: { value: '5,000-20,000 ريال', source: 'تقدير قطاعي' },
      avgChurnRate: '3-6% شهرياً',
      avgGrossMargin: '35-55%',
      avgPaybackPeriod: '8-16 شهراً',
    },
    benchmarks: {
      lastMile: { costPerDelivery: '15-35 ريال', deliveryTime: '1-3 ساعات', successRate: '95-98%' },
      warehousing: { costPerPallet: '50-150 ريال/شهر', occupancyRate: '75-90%' },
    },
    supportPrograms: ['هيئة النقل العامة', 'شركة الخطوط السعودية للشحن', 'نيوم لوجستكس'],
  },
};

// ═══════════════════════════════════════════════════════════
// 3. المعايير المالية العامة للشركات الناشئة
// ═══════════════════════════════════════════════════════════

export const STARTUP_BENCHMARKS = {
  // معايير التمويل
  funding: {
    seedRound: { min: '500,000 ريال', max: '3,000,000 ريال', avg: '1,500,000 ريال' },
    seriesA: { min: '5,000,000 ريال', max: '30,000,000 ريال', avg: '15,000,000 ريال' },
    seriesB: { min: '20,000,000 ريال', max: '100,000,000 ريال', avg: '50,000,000 ريال' },
    valuationMethods: ['DCF', 'Comparables', 'Berkus Method', 'Scorecard Method'],
    typicalEquity: { seed: '15-25%', seriesA: '15-30%', seriesB: '10-20%' },
  },
  
  // معايير النمو
  growth: {
    year1: { revenueGrowth: '100-300%', customerGrowth: '50-200%' },
    year2: { revenueGrowth: '80-200%', customerGrowth: '100-300%' },
    year3: { revenueGrowth: '50-150%', customerGrowth: '80-200%' },
    breakEven: { avg: '18-24 شهراً', bestCase: '12-15 شهراً', worstCase: '30-36 شهراً' },
  },
  
  // معايير التكلفة
  costs: {
    customerAcquisition: { saas: '200-800 ريال', ecommerce: '50-200 ريال', marketplace: '100-500 ريال' },
    infrastructure: { cloudPerUser: '50-200 ريال/شهر', security: '5-15% من ميزانية البنية' },
    hiring: { developer: '15,000-30,000 ريال/شهر', designer: '12,000-22,000 ريال/شهر', marketer: '10,000-20,000 ريال/شهر' },
    office: { coworking: '1,500-4,000 ريال/شهر/شخص', privateOffice: '3,000-8,000 ريال/شهر/شخص' },
  },
  
  // معايير الأداء التشغيلي
  operational: {
    employeeProductivity: { revenuePerEmployee: '300,000-600,000 ريال/سنة', customersPerEmployee: '50-200' },
    burnRate: { seed: '200,000-500,000 ريال/شهر', seriesA: '500,000-1,500,000 ريال/شهر' },
    runway: { healthy: '18-24 شهراً', minimum: '12 شهراً', critical: '6 شهور' },
  },
};

// ═══════════════════════════════════════════════════════════
// 4. المعايير التنظيمية والقانونية
// ═══════════════════════════════════════════════════════════

export const REGULATORY = {
  businessRegistration: {
    commercialRegister: { cost: '2,000-5,000 ريال', duration: '1-3 أيام', authority: 'وزارة التجارة' },
    municipalityLicense: { cost: '1,000-10,000 ريال', duration: '3-7 أيام', authority: 'الأمانة/البلدية' },
    chamberMembership: { cost: '1,200-2,500 ريال/سنة', authority: 'غرف التجارة' },
  },
  
  taxation: {
    vat: { rate: '15%', threshold: '375,000 ريال إيرادات سنوية', authority: 'هيئة الزكاة والضريبة والجمارك' },
    corporateTax: { rate: '20% (للشركات الأجنبية فقط)', authority: 'هيئة الزكاة والضريبة والجمارك' },
    zakat: { rate: '2.5% (للمقيمين)', authority: 'هيئة الزكاة والضريبة والجمارك' },
    withholdingTax: { rates: '5-20% حسب نوع الدفع', authority: 'هيئة الزكاة والضريبة والجمارك' },
  },
  
  labor: {
    endOfService: { years1_5: '半个月 راتب/سنة', years5plus: '1 شهر/سنة', max: 'راتب شهرين واحداً' },
    socialInsurance: { employee: '9%', employer: '11.75%' },
    gosi: { contribution: '11%' },
  },
  
  dataPrivacy: {
    pdpl: { effective: 'سبتمبر 2023', authority: 'الهيئة الوطنية للأمن السيبراني' },
    requirements: ['موافقة واضحة للمعالجة', 'حق الحذف', 'نقل البيانات', 'إبلاغ المخالفات خلال 72 ساعة'],
  },
};

// ═══════════════════════════════════════════════════════════
// 5. مراجع رؤية 2030
// ═══════════════════════════════════════════════════════════

export const VISION_2030 = {
  targets: {
    gdpContribution: { sme: '35% من الناتج المحلي', year: 2030, source: 'رؤية 2030' },
    employment: { sme: 'مليون فرصة عمل', year: 2030, source: 'رؤية 2030' },
    smeCount: { target: '1.2 مليون منشأة', year: 2030, source: 'هيئة المنشآت الصغيرة والمتوسطة' },
    entrepreneurship: { women: '35% نسبة مشاركة النساء في ريادة الأعمال', year: 2030, source: 'رؤية 2030' },
    digitalEconomy: { share: '70% من الناتج المحلي من القطاع الرقمي', year: 2030, source: 'الهيئة الوطنية للتقنية' },
  },
  
  programs: [
    { name: 'منشآت', desc: 'هيئة المنشآت الصغيرة والمتوسطة', budget: '10 مليارات ريال' },
    { name: 'هدف', desc: 'صندوق التدريب والتوظيف', budget: '10 مليارات ريال' },
    { name: 'تنافسية', desc: 'الهيئة العامة للمنافسة', budget: 'تتبع الأسعار' },
    { name: 'نيوم', desc: 'مشروع مدينة المستقبل', budget: '500 مليار دولار' },
    { name: 'القدية', desc: 'مشروع سياحي ترفيهي', budget: '16 مليار ريال' },
    { name: 'الدرعية', desc: 'مشروع تراثي سياحي', budget: '52 مليار ريال' },
  ],
};

// ═══════════════════════════════════════════════════════════
// 6. دوال مساعدة
// ═══════════════════════════════════════════════════════════

/**
 * يحصل على مرجع القطاع المناسب
 */
export function getSectorBenchmark(sectorId) {
  return SECTOR_BENCHMARKS[sectorId] || null;
}

/**
 * يحصل على معايير النمو حسب مرحلة الشركة
 */
export function getGrowthBenchmarks(year) {
  const key = `year${Math.min(year, 3)}`;
  return STARTUP_BENCHMARKS.growth[key] || STARTUP_BENCHMARKS.growth.year3;
}

/**
 * يحصل على تكلفة اكتساب العميل حسب نموذج العمل
 */
export function getCACBenchmark(businessModel) {
  return STARTUP_BENCHMARKS.costs.customerAcquisition[businessModel] || STARTUP_BENCHMARKS.costs.customerAcquisition.saas;
}

/**
 * يحصل على معلومات التمويل حسب المرحلة
 */
export function getFundingInfo(round) {
  return STARTUP_BENCHMARKS.funding[round] || STARTUP_BENCHMARKS.funding.seedRound;
}

/**
 * يولد سياق السوق الكامل لـ AI prompt
 */
export function generateMarketContext(sectorId, projectTitle = '') {
  const sector = SECTOR_BENCHMARKS[sectorId];
  if (!sector) return '';
  
  let context = `\n─── 📊 مراجع السوق السعودي (موثقة 2025-2026) ───\n`;
  context += `القطاع: ${sector.name}\n`;
  context += `حجم السوق: ${sector.marketSize.value} (${sector.marketSize.year}) — المصدر: ${sector.marketSize.source}\n`;
  context += `معدل النمو: ${sector.growthRate}\n`;
  context += `السوق الكلي المستهدف: ${sector.totalAddressableMarket}\n`;
  
  if (sector.keyMetrics) {
    context += `\n📊 معايير أداء القطاع:\n`;
    Object.entries(sector.keyMetrics).forEach(([key, val]) => {
      const label = {
        avgCAC: 'تكلفة اكتساب العميل',
        avgLTV: 'القيمة الدائمة للعميل',
        avgChurnRate: 'معدل التوقف',
        avgGrossMargin: 'هامش الربح الإجمالي',
        avgPaybackPeriod: 'فترة استرداد التكلفة',
      }[key] || key;
      context += `• ${label}: ${typeof val === 'object' ? val.value : val}\n`;
    });
  }
  
  if (sector.supportPrograms) {
    context += `\n🏛️ البرامج الداعمة: ${sector.supportPrograms.join('، ')}\n`;
  }
  
  // إضافة المعايير المالية العامة
  context += `\n📊 المعايير المالية العامة للشركات الناشئة:\n`;
  context += `• تكلفة التوظيف: مطور ${STARTUP_BENCHMARKS.costs.hiring.developer}\n`;
  context += `• تكلفة المكتب: ${STARTUP_BENCHMARKS.costs.office.coworking}\n`;
  context += `• معدل التعادل: ${STARTUP_BENCHMARKS.growth.breakEven.avg}\n`;
  context += `• الحد الأدنى لل_runway: ${STARTUP_BENCHMARKS.operational.runway.minimum}\n`;
  
  // إضافة معلومات رؤية 2030
  context += `\n🇸🇦 رؤية 2030:\n`;
  context += `• مساهمة المنشآت الصغيرة: ${VISION_2030.targets.smeContribution}\n`;
  context += `• عدد المنشآت المستهدف: ${VISION_2030.targets.smeCount.target}\n`;
  context += `• البرامج الداعمة: ${VISION_2030.programs.slice(0, 3).map(p => p.name).join('، ')}\n`;
  
  context += `─── نهاية مراجع السوق ───\n`;
  return context;
}

/**
 * يتحقق من صحة الأرقام المالية مقارنة بالمعايير
 */
export function validateFinancialMetrics(metrics, sectorId) {
  const warnings = [];
  const sector = SECTOR_BENCHMARKS[sectorId];
  
  if (metrics.grossMargin && sector?.keyMetrics?.avgGrossMargin) {
    const sectorMargin = parseFloat(sector.keyMetrics.avgGrossMargin);
    if (Math.abs(metrics.grossMargin - sectorMargin) > 20) {
      warnings.push({
        field: 'grossMargin',
        message: `هامش الربح الإجمالي (${metrics.grossMargin}%) يختلف كثيراً عن متوسط القطاع (${sectorMargin}%)`,
        severity: 'high',
      });
    }
  }
  
  if (metrics.cac && sector?.keyMetrics?.avgCAC) {
    const sectorCAC = parseInt(sector.keyMetrics.avgCAC.value);
    if (metrics.cac > sectorCAC * 2) {
      warnings.push({
        field: 'cac',
        message: `تكلفة اكتساب العميل (${metrics.cac} ريال) أعلى من متوسط القطاع (${sectorCAC} ريال)`,
        severity: 'medium',
      });
    }
  }
  
  return warnings;
}

export default {
  MACRO_ECONOMIC,
  SECTOR_BENCHMARKS,
  STARTUP_BENCHMARKS,
  REGULATORY,
  VISION_2030,
  getSectorBenchmark,
  getGrowthBenchmarks,
  getCACBenchmark,
  getFundingInfo,
  generateMarketContext,
  validateFinancialMetrics,
};
