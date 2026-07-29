export function formatCurrency(amount, currency = 'USD') {
  const locale = 'ar';
  const safeAmount = Number(amount || 0);

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(safeAmount);
  } catch (error) {
    return `${safeAmount} ${currency}`;
  }
}

export function formatDate(value) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('ar', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export function formatRelativeStatus(status) {
  const labels = {
    open: 'مفتوحة',
    closed: 'مغلقة',
    pending: 'قيد الانتظار',
    reviewed: 'قيد المراجعة',
    hired: 'تم التوظيف',
    rejected: 'مرفوض',
    active: 'نشط',
    completed: 'مكتمل',
    cancelled: 'ملغي',
    paid: 'مدفوع',
  };

  return labels[status] || status;
}

