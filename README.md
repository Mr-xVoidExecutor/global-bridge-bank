# Global Bridge International Trust Bank Limited — Next.js + Supabase

সম্পূর্ণ Next.js (App Router) ব্যাংকিং ডেমো। সাইটের সব লেখা ইংরেজিতে। ডাটাবেস Supabase, হোস্টিং Vercel।

## এক নজরে ফিচার
পাবলিক: Home, Rates calculator, Services, Branches, News, FAQ, Contact form.
গ্রাহক: Login + 2-step verification (demo OTP), Dashboard overview, Send money abroad (KYC-gated), Transfer between own accounts, Beneficiaries, Statement (filter + CSV + print/PDF), Loans & FDR applications, Cards (block/unblock), Notifications, Profile edit + KYC upload, Password change, Dark mode.
অ্যাডমিন: Dashboard stats, Customers (open account, adjust balance, freeze, KYC review, delete), Transactions review, Loans/FDR review, Rates & fee editor, Site content CMS (services/FAQ/news/branches), Contact messages, CSV reports, Audit log, Staff & roles (officer/admin).

## নতুন কাস্টমার ড্যাশবোর্ড (আলাদা পেজ)
- `/login`-এ **একাউন্ট নম্বর + ৬ ডিজিট PIN** দিলে `/dashboard` খোলে। এটি পাবলিক হেডার/ফুটার ছাড়া সম্পূর্ণ আলাদা পেজ।
- উপরে প্রোফাইল কার্ড (ছবি, নাম, একাউন্ট নম্বর + কপি বাটন, ব্যালেন্স, KYC), নিচে সেকশন অনুযায়ী আইকন-গ্রিড: Banking, Transactions, Payments, Services, My account।
- মেনু বদলাতে `lib/menu.ts` দেখুন। `soon: true` দেওয়া আইটেম (Add money, Scheduled, Pay bills, Mobile recharge) এখনো ব্যাকএন্ড ছাড়া, তাই "Soon" ব্যাজসহ বন্ধ থাকে।
- **Send money:** দেশ বাছাই করে Bank account / Mobile wallet ট্যাব নিলে সেই দেশের ব্যাংক বা ওয়ালেটের তালিকা আসে (বাংলাদেশে বিকাশ, নগদ, রকেট, উপায় ইত্যাদি)। ডেটা: `lib/countries.ts`।
- **লোগো:** অফিসিয়াল লোগো `public/logos/` ফোল্ডারে ফাইলের নাম মিলিয়ে রাখুন (তালিকা: `public/logos/README.md`)। না থাকলে ব্র্যান্ড-রঙের ব্যাজ দেখায়।
- নতুন দেশের রেট যোগ করতে Supabase SQL Editor-এ `supabase/rates_more_countries.sql` একবার চালান।

## সেটআপ ধাপে ধাপে

### ১. Supabase
1. supabase.com-এ নতুন প্রজেক্ট খুলুন।
2. SQL Editor → New query → `supabase/schema.sql`-এর পুরো লেখা পেস্ট করে Run করুন।
3. Authentication → Providers → Email → **Allow new users to sign up বন্ধ করুন**।
4. Authentication → Users → Add user দিয়ে নিজের অ্যাডমিন ইমেইল/পাসওয়ার্ড বানান (Auto Confirm টিক দিন)।
5. SQL Editor-এ চালান: `update public.profiles set role='admin' where email='আপনার@ইমেইল';`
6. Project Settings → API থেকে কপি করুন: Project URL, anon key, service_role key।

### ২. লোকাল / এনভায়রনমেন্ট ভ্যারিয়েবল
`.env.example` কপি করে `.env.local` বানান এবং মান বসান:
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
```
`SUPABASE_SERVICE_ROLE_KEY` কখনো `NEXT_PUBLIC_` প্রিফিক্স দেবেন না, এটা শুধু সার্ভারে (API route) ব্যবহার হয়।

### ৩. GitHub-এ পুশ (Termux)
```
cd ~
unzip ~/storage/downloads/global-bridge-nextjs.zip
cd global-bridge-nextjs
git init && git add . && git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/আপনার-ইউজারনেম/আপনার-রিপো.git
git push -u origin main
```

### ৪. Vercel
1. vercel.com → Add New → Project → GitHub রিপো Import করুন।
2. Framework Preset: Next.js (স্বয়ংক্রিয় শনাক্ত হবে)।
3. Environment Variables-এ চারটি ভ্যারিয়েবল (ধাপ ২-এর মতো) যোগ করুন।
4. Deploy।

### ৫. পরীক্ষা
অ্যাডমিন ইমেইলে লগইন → OTP ডেমো কোড স্ক্রিনে দেখাবে (ইমেইল প্রোভাইডার যুক্ত নেই) → Customers ট্যাব থেকে টেস্ট গ্রাহক খুলুন → লগআউট করে গ্রাহকে ঢুকে KYC জমা দিন → অ্যাডমিনে ফিরে KYC অনুমোদন করুন → গ্রাহক এখন আন্তর্জাতিক লেনদেন পাঠাতে পারবে → অ্যাডমিন Transactions থেকে অনুমোদন/বাতিল করুন।

## গুরুত্বপূর্ণ সীমাবদ্ধতা (সততার সাথে জানানো হলো)
- **আসল টাকা লেনদেন হয় না।** এটি কাল্পনিক ব্যাংক; কোনো SWIFT নেটওয়ার্ক, ব্যাংক বা মোবাইল ওয়ালেটের সাথে সংযুক্ত নয়।
- **2FA/OTP ডেমো স্তরের।** ইমেইল প্রোভাইডার (Resend ইত্যাদি) যুক্ত না থাকায় কোড স্ক্রিনে দেখানো হয়। বাস্তব ব্যবহারে এটি নিরাপত্তা নয়।
- **লগইন রেট-লিমিট** ক্লায়েন্ট থেকে ডাকা একটা অতিরিক্ত স্তর মাত্র, পূর্ণ সুরক্ষা নয়।
- **ইমেইল নোটিফিকেশন** পাঠানো হয় না; পরিবর্তে অ্যাপের ভেতরে নোটিফিকেশন (notifications টেবিল) থাকে।
- লাইসেন্স ছাড়া প্রকৃত মানুষের টাকা নেওয়া বা পাঠানোর প্রতিশ্রুতি দেওয়া আইনত নিষিদ্ধ। এই প্রজেক্ট শুধু শেখা/ডেমো/পোর্টফোলিওর জন্য।

## পরে যা যোগ করা যায়
আসল ইমেইল (Resend/SendGrid) দিয়ে OTP ও নোটিফিকেশন পাঠানো, SSR-ভিত্তিক রাউট গার্ড (middleware), Supabase Storage-এ KYC ছবি রাখা (বর্তমানে base64 হিসেবে ডাটাবেসে), real-time আপডেট।
