"use client";

export const toDateInputValue = (date: Date) => date.toISOString().slice(0, 10);

export const getDefaultUsageAnalyticsRange = () => {
  const endDate = toDateInputValue(new Date());
  const start = new Date();
  start.setDate(start.getDate() - 6);
  return {
    startDate: toDateInputValue(start),
    endDate,
  };
};

export const formatCurrency = (value: number | null | undefined) => {
  const amount = value ?? 0;
  // Os valores são custos em USD (os rótulos dizem "USD"); só a formatação
  // numérica passa a pt-BR, a moeda continua USD para não trocar o símbolo.
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: amount < 10 ? 2 : 0,
    maximumFractionDigits: amount < 10 ? 2 : 0,
  }).format(amount);
};

export const formatNumber = (value: number | null | undefined) =>
  new Intl.NumberFormat("pt-BR").format(value ?? 0);
