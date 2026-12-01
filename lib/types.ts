export type Profile = {
  id: string; role: "user" | "officer" | "admin"; full_name: string; email: string;
  phone: string | null; addr: string | null; nid: string | null; dob: string | null; photo: string | null;
  kyc_status: "none" | "pending" | "verified" | "rejected"; kyc_note: string | null; created_at: string;
};
export type Account = {
  id: string; user_id: string; type: "savings" | "current"; acc_no: string; balance: number;
  currency: string; status: "active" | "frozen"; daily_limit: number; monthly_limit: number; created_at: string;
};
export type Card = { id: string; account_id: string; last4: string; status: "active" | "blocked"; created_at: string };
export type Tx = {
  id: number; account_id: string; kind: string; descr: string; amount: number; fee: number;
  balance_after: number; status: "pending" | "completed" | "rejected"; created_at: string;
};
export type Beneficiary = { id: string; user_id: string; country: string; method: string; name: string; number: string; bank_name: string | null };
export type Loan = {
  id: number; user_id: string; account_id: string; kind: "loan" | "fdr"; amount: number; term_months: number;
  purpose: string | null; status: "pending" | "approved" | "rejected"; admin_note: string | null; created_at: string;
};
export type Notif = { id: number; user_id: string; title: string; body: string; read: boolean; created_at: string };
