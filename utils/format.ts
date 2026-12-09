export const formatCurrency = (amount: number): string => {
  return `$${amount.toFixed(2).replace(/\.00$/, '')}`;
};

export const formatCurrencyExact = (amount: number): string => {
  return `$${amount.toFixed(2)}`;
};

export const formatCardNumber = (raw: string): string => {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
};

export const formatExpiry = (raw: string): string => {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
};

export const detectCardNetwork = (number: string): 'VISA' | 'MASTERCARD' | 'AMEX' | 'CARD' => {
  const clean = number.replace(/\D/g, '');
  if (clean.startsWith('4')) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(clean)) return 'MASTERCARD';
  if (/^3[47]/.test(clean)) return 'AMEX';
  return 'CARD';
};
