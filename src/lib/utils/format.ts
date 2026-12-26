// Intl 使用十进制舍入，避免 2.55.toFixed(1) 一类的二进制边界误差。
const decimal = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1, useGrouping: false });
const integer = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0, useGrouping: false });

export const formatNumber = (value: number, digits: 0 | 1 = 1) =>
  (digits === 0 ? integer : decimal).format(value);
