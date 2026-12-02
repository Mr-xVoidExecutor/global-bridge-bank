// Destination countries with their banks and mobile wallets.
// Wallet entries are "Name#brandColour". Brand colours are approximate and only used for the fallback badge;
// official logo files placed in /public/logos/<slug>.svg (or .png) automatically replace the badge.
export type Provider = { name: string; color?: string };
export type Country = {
  name: string; code: string; currency: string;
  methods: string[]; wallets: Provider[]; banks: Provider[];
};

const RAW: [string, string, string, string, string][] = [
  ["United States", "US", "USD", "Zelle#6D1ED4,Venmo#3D95CE,Cash App#00D632,PayPal#003087", "JPMorgan Chase,Bank of America,Wells Fargo,Citibank,U.S. Bank"],
  ["United Kingdom", "GB", "GBP", "Wise#9FE870,Revolut#191C1F,PayPal#003087", "Barclays,HSBC UK,Lloyds Bank,NatWest,Santander UK"],
  ["Eurozone", "EU", "EUR", "PayPal#003087,Revolut#191C1F,Wise#9FE870", "Deutsche Bank,BNP Paribas,ING,Santander,UniCredit"],
  ["India", "IN", "INR", "PhonePe#5F259F,Google Pay#1A73E8,Paytm#00BAF2,BHIM UPI#F37021,Amazon Pay#FF9900", "State Bank of India,HDFC Bank,ICICI Bank,Axis Bank,Punjab National Bank,Kotak Mahindra Bank,Bank of Baroda,Canara Bank"],
  ["Saudi Arabia", "SA", "SAR", "STC Pay#4F008C,Urpay,Mobily Pay", "Al Rajhi Bank,Saudi National Bank,Riyad Bank,SABB,Alinma Bank"],
  ["United Arab Emirates", "AE", "AED", "Careem Pay,Payit,e& money", "Emirates NBD,First Abu Dhabi Bank,ADCB,Mashreq Bank,Dubai Islamic Bank"],
  ["Malaysia", "MY", "MYR", "Touch ’n Go eWallet#005ABB,GrabPay#00B14F,Boost#EE2E24,ShopeePay#EE4D2D", "Maybank,CIMB Bank,Public Bank,RHB Bank,Hong Leong Bank"],
  ["Japan", "JP", "JPY", "PayPay#FF0033,Rakuten Pay#BF0000,LINE Pay#06C755", "MUFG Bank,SMBC,Mizuho Bank,Japan Post Bank"],
  ["Canada", "CA", "CAD", "Interac e-Transfer#FFC600,PayPal#003087", "RBC,TD Bank,Scotiabank,BMO,CIBC"],
  ["Australia", "AU", "AUD", "PayID,PayPal#003087,Wise#9FE870", "Commonwealth Bank,Westpac,ANZ,NAB"],
  ["Kenya", "KE", "KES", "M-Pesa#4CAF50,Airtel Money#E4002B,T-Kash", "KCB Bank,Equity Bank,Co-operative Bank,NCBA Bank,Absa Bank Kenya"],
  ["Philippines", "PH", "PHP", "GCash#007CFF,Maya,GrabPay#00B14F", "BDO Unibank,BPI,Metrobank,Landbank,UnionBank"],
  ["Pakistan", "PK", "PKR", "JazzCash#E0242B,Easypaisa#3EB549,SadaPay#00D1B2,NayaPay#F58220", "HBL,UBL,MCB Bank,Meezan Bank,Allied Bank,Bank Alfalah"],
  ["Nepal", "NP", "NPR", "eSewa#60BB46,Khalti#5D2E91,IME Pay#E31E24", "Nabil Bank,NIC Asia Bank,Global IME Bank,Nepal Investment Mega Bank,Himalayan Bank,Everest Bank"],
  ["Singapore", "SG", "SGD", "PayNow#7B1FA2,GrabPay#00B14F,DBS PayLah!#E4002B", "DBS Bank,OCBC Bank,UOB,Citibank Singapore"],
  ["Bangladesh", "BD", "BDT", "bKash#E2136E,Nagad#EE4023,Rocket#8C3494,Upay#F5A800,SureCash#00A651,mCash#00843D,OK Wallet#E4002B,tap#0E8A4B,MyCash#1D5FA8", "Sonali Bank,Janata Bank,Agrani Bank,Rupali Bank,Dutch-Bangla Bank,BRAC Bank,City Bank,Eastern Bank,Islami Bank Bangladesh,Prime Bank,Pubali Bank,Southeast Bank,United Commercial Bank,Mutual Trust Bank,One Bank,Trust Bank,Standard Chartered Bangladesh,HSBC Bangladesh,Jamuna Bank,Bank Asia,Social Islami Bank,AB Bank,Al-Arafah Islami Bank,Premier Bank,EXIM Bank,Shahjalal Islami Bank,Mercantile Bank"],
  ["Sri Lanka", "LK", "LKR", "FriMi,Genie,eZ Cash", "Bank of Ceylon,People’s Bank,Commercial Bank,Sampath Bank,Hatton National Bank"],
  ["Indonesia", "ID", "IDR", "GoPay#00AA13,OVO#4C2A86,DANA#118EEA,ShopeePay#EE4D2D,LinkAja#E82529", "Bank Mandiri,BCA,BNI,BRI,CIMB Niaga"],
];

const wallet = (s: string): Provider[] => s.split(",").map((x) => { const [name, c] = x.split("#"); return { name, color: c ? "#" + c : undefined }; });

export const COUNTRIES: Country[] = RAW.map(([name, code, currency, w, b]) => ({
  name, code, currency,
  methods: ["Bank account", "Mobile wallet"],
  wallets: wallet(w),
  banks: b.split(",").map((n) => ({ name: n })),
}));
