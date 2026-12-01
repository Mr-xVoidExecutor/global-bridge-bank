export type Country = { name: string; currency: string; methods: string[] };

export const COUNTRIES: Country[] = [
  { name: "United States", currency: "USD", methods: ["Bank account"] },
  { name: "United Kingdom", currency: "GBP", methods: ["Bank account"] },
  { name: "Eurozone", currency: "EUR", methods: ["Bank account (IBAN)"] },
  { name: "India", currency: "INR", methods: ["Bank account", "UPI"] },
  { name: "Saudi Arabia", currency: "SAR", methods: ["Bank account"] },
  { name: "United Arab Emirates", currency: "AED", methods: ["Bank account"] },
  { name: "Malaysia", currency: "MYR", methods: ["Bank account"] },
  { name: "Japan", currency: "JPY", methods: ["Bank account"] },
  { name: "Canada", currency: "CAD", methods: ["Bank account"] },
  { name: "Australia", currency: "AUD", methods: ["Bank account"] },
  { name: "Kenya", currency: "KES", methods: ["Bank account", "M-Pesa"] },
  { name: "Philippines", currency: "PHP", methods: ["Bank account", "GCash"] },
  { name: "Pakistan", currency: "PKR", methods: ["Bank account", "JazzCash"] },
  { name: "Nepal", currency: "NPR", methods: ["Bank account", "eSewa"] },
  { name: "Singapore", currency: "SGD", methods: ["Bank account"] },
];
