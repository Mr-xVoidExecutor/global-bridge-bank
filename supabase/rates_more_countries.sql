-- Run once in the Supabase SQL Editor: adds exchange rates for the newly added destination countries.
-- Values are demo rates (BDT per 1 unit); edit them later from Admin > Rates.
insert into public.rates(currency,rate) values ('BDT',1),('LKR',.38),('IDR',.0076)
on conflict (currency) do nothing;
