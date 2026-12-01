-- =====================================================================
-- Global Bridge International Trust Bank Limited — Full schema.
-- Run this entire file once in the Supabase SQL Editor.
-- Then go to Authentication > Providers > Email and turn OFF "Allow new users to sign up".
-- =====================================================================
create extension if not exists pgcrypto;

create table public.profiles(
  id uuid primary key references auth.users on delete cascade,
  role text not null default 'user' check (role in ('user','officer','admin')),
  full_name text, email text, phone text, addr text, nid text, dob text, photo text,
  kyc_status text not null default 'none' check (kyc_status in ('none','pending','verified','rejected')),
  kyc_note text, kyc_nid_doc text, kyc_selfie text,
  created_at timestamptz default now()
);

create table public.accounts(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  type text not null default 'savings' check (type in ('savings','current')),
  acc_no text unique not null,
  balance numeric(16,2) not null default 0 check (balance >= 0),
  currency text not null default 'BDT',
  status text not null default 'active' check (status in ('active','frozen')),
  daily_limit numeric(16,2) not null default 500000,
  monthly_limit numeric(16,2) not null default 5000000,
  created_at timestamptz default now()
);

create table public.cards(
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts on delete cascade,
  last4 text not null,
  status text not null default 'active' check (status in ('active','blocked')),
  created_at timestamptz default now()
);

create table public.transactions(
  id bigint generated always as identity primary key,
  account_id uuid not null references public.accounts on delete cascade,
  kind text not null, descr text, amount numeric(16,2) not null, fee numeric(16,2) default 0,
  balance_after numeric(16,2), status text not null default 'completed' check (status in ('pending','completed','rejected')),
  created_at timestamptz default now()
);

create table public.beneficiaries(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  country text not null, method text not null, name text not null, number text not null, bank_name text,
  created_at timestamptz default now()
);

create table public.loans(
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  account_id uuid references public.accounts,
  kind text not null check (kind in ('loan','fdr')),
  amount numeric(16,2) not null, term_months int not null default 12, purpose text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note text, created_at timestamptz default now()
);

create table public.notifications(
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  title text not null, body text, read boolean not null default false, created_at timestamptz default now()
);

create table public.messages(
  id bigint generated always as identity primary key,
  name text, email text, subject text, body text, status text not null default 'new' check (status in ('new','read','replied')),
  created_at timestamptz default now()
);

create table public.audit_log(
  id bigint generated always as identity primary key,
  actor uuid, action text not null, target text, details jsonb, created_at timestamptz default now()
);

create table public.failed_logins( id bigint generated always as identity primary key, email text not null, created_at timestamptz default now() );

create table public.otp_codes(
  id bigint generated always as identity primary key, user_id uuid not null references auth.users on delete cascade,
  code text not null, expires_at timestamptz not null, used boolean not null default false, created_at timestamptz default now()
);

create table public.rates( currency text primary key, rate numeric(10,4) not null );
insert into public.rates(currency,rate) values
 ('USD',122),('EUR',132),('GBP',154),('INR',1.46),('SAR',32.5),('AED',33.2),('MYR',26),
 ('JPY',.81),('CAD',89),('AUD',80),('KES',.95),('PHP',2.1),('PKR',.44),('NPR',.91),('SGD',91);

create table public.settings( key text primary key, value jsonb not null );
insert into public.settings(key,value) values ('fee', '{"percent":1,"min":100}');

create table public.content_blocks(
  id bigint generated always as identity primary key,
  type text not null check (type in ('service','faq','news','branch')),
  title text not null, body text, extra jsonb, sort int not null default 0,
  published boolean not null default true, created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.cards enable row level security;
alter table public.transactions enable row level security;
alter table public.beneficiaries enable row level security;
alter table public.loans enable row level security;
alter table public.notifications enable row level security;
alter table public.messages enable row level security;
alter table public.audit_log enable row level security;
alter table public.rates enable row level security;
alter table public.settings enable row level security;
alter table public.content_blocks enable row level security;

create function public.is_admin() returns boolean language sql security definer set search_path=public stable as
 $$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;
create function public.is_staff() returns boolean language sql security definer set search_path=public stable as
 $$ select exists(select 1 from profiles where id=auth.uid() and role in ('officer','admin')) $$;

create policy p_sel on public.profiles for select using (id=auth.uid() or is_staff());
create policy a_sel on public.accounts for select using (user_id=auth.uid() or is_staff());
create policy c_sel on public.cards for select using (exists(select 1 from accounts where accounts.id=cards.account_id and (accounts.user_id=auth.uid() or is_staff())));
create policy t_sel on public.transactions for select using (exists(select 1 from accounts where accounts.id=transactions.account_id and (accounts.user_id=auth.uid() or is_staff())));
create policy b_sel on public.beneficiaries for select using (user_id=auth.uid());
create policy l_sel on public.loans for select using (user_id=auth.uid() or is_staff());
create policy n_sel on public.notifications for select using (user_id=auth.uid());
create policy m_sel on public.messages for select using (is_staff());
create policy al_sel on public.audit_log for select using (is_admin());
create policy r_sel on public.rates for select using (true);
create policy s_sel on public.settings for select using (true);
create policy cb_sel on public.content_blocks for select using (published or is_staff());

create function public.log_action(p_action text,p_target text,p_details jsonb) returns void language sql security definer set search_path=public as
 $$ insert into audit_log(actor,action,target,details) values (auth.uid(),p_action,p_target,p_details) $$;

create sequence public.acc_serial start 1000001 minvalue 1000001;
create function public.luhn_check_digit(p_base text) returns int language plpgsql immutable as $$
declare i int; d int; s int := 0; dbl boolean := true;
begin
  for i in reverse length(p_base)..1 loop
    d := substr(p_base,i,1)::int;
    if dbl then d := d*2; if d>9 then d := d-9; end if; end if;
    s := s+d; dbl := not dbl;
  end loop;
  return (10 - (s % 10)) % 10;
end $$;
-- Account number: BBB(branch 101) + TT(10 savings / 20 current) + 7-digit serial + Luhn check digit = 13 digits
create function public.gen_acc_no(p_type text default 'savings') returns text language plpgsql set search_path=public as $$
declare v_base text; v_no text; v_code text := case when p_type='current' then '20' else '10' end;
begin
  loop
    v_base := '101' || v_code || nextval('public.acc_serial')::text;
    v_no := v_base || public.luhn_check_digit(v_base)::text;
    exit when not exists (select 1 from accounts where acc_no=v_no);
  end loop;
  return v_no;
end $$;

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare v_acc uuid;
begin
  insert into profiles(id,full_name,email) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email);
  insert into accounts(user_id,type,acc_no,balance) values (new.id,'savings',gen_acc_no(),0) returning id into v_acc;
  insert into cards(account_id,last4) values (v_acc, lpad((floor(random()*10000))::int::text,4,'0'));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create function public.notify_tx_status() returns trigger language plpgsql security definer set search_path=public as $$
declare v_user uuid;
begin
  if new.status is distinct from old.status then
    select user_id into v_user from accounts where id=new.account_id;
    insert into notifications(user_id,title,body) values (v_user,
      case new.status when 'completed' then 'Transaction completed' when 'rejected' then 'Transaction rejected' else 'Transaction update' end,
      new.descr||' — current status: '||new.status);
  end if; return new;
end $$;
create trigger trg_tx_notify after update on public.transactions for each row execute function public.notify_tx_status();

create function public.notify_loan_status() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.status is distinct from old.status then
    insert into notifications(user_id,title,body) values (new.user_id,
      case new.kind when 'fdr' then 'FDR application update' else 'Loan application update' end,
      'Your application is now: '||new.status||coalesce(' — '||new.admin_note,''));
  end if; return new;
end $$;
create trigger trg_loan_notify after update on public.loans for each row execute function public.notify_loan_status();

create function public.update_my_profile(p_phone text,p_addr text,p_photo text) returns void language sql security definer set search_path=public as
 $$ update profiles set phone=p_phone, addr=p_addr, photo=coalesce(p_photo,photo) where id=auth.uid() $$;

create function public.submit_kyc(p_nid text,p_dob text,p_nid_doc text,p_selfie text) returns void language sql security definer set search_path=public as
 $$ update profiles set nid=p_nid, dob=p_dob, kyc_nid_doc=p_nid_doc, kyc_selfie=p_selfie, kyc_status='pending', kyc_note=null where id=auth.uid() $$;

create function public.admin_review_kyc(p_user uuid,p_ok boolean,p_note text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not is_staff() then raise exception 'Not authorized'; end if;
  update profiles set kyc_status = case when p_ok then 'verified' else 'rejected' end, kyc_note=p_note where id=p_user;
  insert into notifications(user_id,title,body) values (p_user,'KYC review', case when p_ok then 'Your identity verification has been approved.' else 'Your KYC was rejected: '||coalesce(p_note,'') end);
  perform log_action('kyc_review',p_user::text,jsonb_build_object('ok',p_ok,'note',p_note));
end $$;

create function public.add_beneficiary(p_country text,p_method text,p_name text,p_number text,p_bank text) returns uuid language plpgsql security definer set search_path=public as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'Please log in'; end if;
  insert into beneficiaries(user_id,country,method,name,number,bank_name) values (auth.uid(),p_country,p_method,p_name,p_number,p_bank) returning id into v_id;
  return v_id;
end $$;
create function public.delete_beneficiary(p_id uuid) returns void language sql security definer set search_path=public as
 $$ delete from beneficiaries where id=p_id and user_id=auth.uid() $$;

create function public.check_limits(p_account uuid,p_amount numeric) returns void language plpgsql security definer set search_path=public as $$
declare v_day numeric; v_month numeric; v_dl numeric; v_ml numeric;
begin
  select daily_limit,monthly_limit into v_dl,v_ml from accounts where id=p_account;
  select coalesce(sum(-amount),0) into v_day from transactions where account_id=p_account and amount<0 and status<>'rejected' and created_at > now()-interval '1 day';
  select coalesce(sum(-amount),0) into v_month from transactions where account_id=p_account and amount<0 and status<>'rejected' and created_at > now()-interval '30 days';
  if v_day+p_amount > v_dl then raise exception 'Daily transaction limit (BDT %) exceeded', v_dl; end if;
  if v_month+p_amount > v_ml then raise exception 'Monthly transaction limit (BDT %) exceeded', v_ml; end if;
end $$;

create function public.send_international(p_account uuid,p_country text,p_method text,p_name text,p_number text,p_bank text,p_amount numeric,p_get_label text)
returns void language plpgsql security definer set search_path=public as $$
declare v_bal numeric; v_st text; v_owner uuid; v_kyc text; v_fee numeric; v_pct numeric; v_min numeric;
begin
  if auth.uid() is null then raise exception 'Please log in'; end if;
  if p_amount is null or p_amount<=0 then raise exception 'Enter a valid amount'; end if;
  select user_id,balance,status into v_owner,v_bal,v_st from accounts where id=p_account for update;
  if v_owner is distinct from auth.uid() then raise exception 'Not authorized'; end if;
  if v_st<>'active' then raise exception 'Account is not active'; end if;
  select kyc_status into v_kyc from profiles where id=auth.uid();
  if v_kyc<>'verified' then raise exception 'Please complete KYC verification before sending international transfers'; end if;
  select (value->>'percent')::numeric,(value->>'min')::numeric into v_pct,v_min from settings where key='fee';
  v_fee:=greatest(v_min,round(p_amount*v_pct/100,2));
  perform check_limits(p_account,p_amount+v_fee);
  if v_bal<p_amount+v_fee then raise exception 'Insufficient balance'; end if;
  update accounts set balance=balance-(p_amount+v_fee) where id=p_account;
  insert into transactions(account_id,kind,descr,amount,fee,balance_after,status)
   values(p_account,'International transfer',p_country||' · '||p_method||' · '||p_name||' ('||p_number||') '||coalesce(p_bank,'')||' · recipient receives '||p_get_label,
          -(p_amount+v_fee),v_fee,v_bal-p_amount-v_fee,'pending');
  perform log_action('send_international',p_account::text,jsonb_build_object('amount',p_amount,'country',p_country));
end $$;

create function public.internal_transfer(p_from uuid,p_to_acc_no text,p_amount numeric,p_note text) returns void language plpgsql security definer set search_path=public as $$
declare v_owner uuid; v_bal numeric; v_st text; v_to uuid; v_to_bal numeric;
begin
  if p_amount is null or p_amount<=0 then raise exception 'Enter a valid amount'; end if;
  select user_id,balance,status into v_owner,v_bal,v_st from accounts where id=p_from for update;
  if v_owner is distinct from auth.uid() then raise exception 'Not authorized'; end if;
  if v_st<>'active' then raise exception 'Account is not active'; end if;
  select id,balance into v_to,v_to_bal from accounts where acc_no=p_to_acc_no and user_id=auth.uid() for update;
  if v_to is null then raise exception 'Recipient account not found (own accounts only)'; end if;
  if v_to=p_from then raise exception 'Cannot transfer to the same account'; end if;
  if v_bal<p_amount then raise exception 'Insufficient balance'; end if;
  update accounts set balance=balance-p_amount where id=p_from;
  update accounts set balance=balance+p_amount where id=v_to;
  insert into transactions(account_id,kind,descr,amount,balance_after) values (p_from,'Internal transfer',coalesce(p_note,'')||' → '||p_to_acc_no,-p_amount,v_bal-p_amount);
  insert into transactions(account_id,kind,descr,amount,balance_after) values (v_to,'Internal transfer',coalesce(p_note,'')||' (received)',p_amount,v_to_bal+p_amount);
end $$;

create function public.request_loan(p_kind text,p_account uuid,p_amount numeric,p_term int,p_purpose text) returns bigint language plpgsql security definer set search_path=public as $$
declare v_id bigint; v_owner uuid;
begin
  select user_id into v_owner from accounts where id=p_account;
  if v_owner is distinct from auth.uid() then raise exception 'Not authorized'; end if;
  insert into loans(user_id,account_id,kind,amount,term_months,purpose) values (auth.uid(),p_account,p_kind,p_amount,p_term,p_purpose) returning id into v_id;
  return v_id;
end $$;

create function public.admin_review_loan(p_loan bigint,p_ok boolean,p_note text) returns void language plpgsql security definer set search_path=public as $$
declare l loans; v_bal numeric;
begin
  if not is_staff() then raise exception 'Not authorized'; end if;
  select * into l from loans where id=p_loan and status='pending' for update;
  if not found then raise exception 'No matching pending application found'; end if;
  if p_ok then
    update loans set status='approved', admin_note=p_note where id=p_loan;
    if l.kind='loan' then
      update accounts set balance=balance+l.amount where id=l.account_id returning balance into v_bal;
      insert into transactions(account_id,kind,descr,amount,balance_after) values (l.account_id,'Loan disbursement','Approved loan #'||p_loan,l.amount,v_bal);
    else
      update accounts set balance=balance-l.amount where id=l.account_id returning balance into v_bal;
      insert into transactions(account_id,kind,descr,amount,balance_after) values (l.account_id,'FDR booking','Fixed deposit #'||p_loan,-l.amount,v_bal);
    end if;
  else
    update loans set status='rejected', admin_note=p_note where id=p_loan;
  end if;
  perform log_action('loan_review',p_loan::text,jsonb_build_object('ok',p_ok,'kind',l.kind));
end $$;

create function public.toggle_card(p_card uuid) returns void language plpgsql security definer set search_path=public as $$
declare v_owner uuid; v_st text;
begin
  select a.user_id,c.status into v_owner,v_st from cards c join accounts a on a.id=c.account_id where c.id=p_card;
  if v_owner is distinct from auth.uid() then raise exception 'Not authorized'; end if;
  update cards set status = case when v_st='active' then 'blocked' else 'active' end where id=p_card;
end $$;

create function public.admin_adjust(p_account uuid,p_amount numeric,p_note text) returns void language plpgsql security definer set search_path=public as $$
declare v_bal numeric;
begin
  if not is_admin() then raise exception 'Not authorized'; end if;
  update accounts set balance=balance+p_amount where id=p_account returning balance into v_bal;
  insert into transactions(account_id,kind,descr,amount,balance_after) values (p_account, case when p_amount>=0 then 'Admin credit' else 'Admin debit' end,'Admin: '||coalesce(nullif(p_note,''),'no reason given'),p_amount,v_bal);
  perform log_action('admin_adjust',p_account::text,jsonb_build_object('amount',p_amount,'note',p_note));
end $$;

create function public.admin_set_account_status(p_account uuid,p_status text) returns void language plpgsql security definer set search_path=public as $$
begin if not is_admin() then raise exception 'Not authorized'; end if;
  update accounts set status=p_status where id=p_account;
  perform log_action('account_status',p_account::text,jsonb_build_object('status',p_status));
end $$;

create function public.admin_open_account(p_user uuid,p_type text) returns uuid language plpgsql security definer set search_path=public as $$
declare v_id uuid;
begin
  if not is_admin() then raise exception 'Not authorized'; end if;
  insert into accounts(user_id,type,acc_no) values (p_user,p_type,gen_acc_no(p_type)) returning id into v_id;
  insert into cards(account_id,last4) values (v_id, lpad((floor(random()*10000))::int::text,4,'0'));
  perform log_action('open_account',v_id::text,jsonb_build_object('user',p_user,'type',p_type));
  return v_id;
end $$;

create function public.admin_update_user(p_user uuid,p_name text,p_phone text) returns void language plpgsql security definer set search_path=public as $$
begin if not is_staff() then raise exception 'Not authorized'; end if;
  update profiles set full_name=p_name, phone=p_phone where id=p_user;
  perform log_action('update_profile',p_user::text,jsonb_build_object('name',p_name));
end $$;

create function public.admin_review_tx(p_tx bigint,p_ok boolean) returns void language plpgsql security definer set search_path=public as $$
declare t transactions; v_bal numeric;
begin
  if not is_staff() then raise exception 'Not authorized'; end if;
  select * into t from transactions where id=p_tx and status='pending' for update;
  if not found then raise exception 'No matching pending transaction found'; end if;
  if p_ok then update transactions set status='completed' where id=p_tx;
  else
    update transactions set status='rejected' where id=p_tx;
    update accounts set balance=balance-t.amount where id=t.account_id returning balance into v_bal;
    insert into transactions(account_id,kind,descr,amount,balance_after) values (t.account_id,'Refund','Refund for rejected transaction #'||p_tx,-t.amount,v_bal);
  end if;
  perform log_action('tx_review',p_tx::text,jsonb_build_object('ok',p_ok));
end $$;

create function public.admin_set_rate(p_currency text,p_rate numeric) returns void language plpgsql security definer set search_path=public as $$
begin if not is_admin() then raise exception 'Not authorized'; end if;
  insert into rates(currency,rate) values (p_currency,p_rate) on conflict (currency) do update set rate=excluded.rate;
  perform log_action('set_rate',p_currency,jsonb_build_object('rate',p_rate));
end $$;

create function public.admin_set_fee(p_percent numeric,p_min numeric) returns void language plpgsql security definer set search_path=public as $$
begin if not is_admin() then raise exception 'Not authorized'; end if;
  update settings set value=jsonb_build_object('percent',p_percent,'min',p_min) where key='fee';
  perform log_action('set_fee','fee',jsonb_build_object('percent',p_percent,'min',p_min));
end $$;

create function public.admin_upsert_content(p_id bigint,p_type text,p_title text,p_body text,p_extra jsonb,p_sort int,p_published boolean) returns bigint language plpgsql security definer set search_path=public as $$
declare v_id bigint;
begin
  if not is_admin() then raise exception 'Not authorized'; end if;
  if p_id is null then
    insert into content_blocks(type,title,body,extra,sort,published) values (p_type,p_title,p_body,p_extra,coalesce(p_sort,0),coalesce(p_published,true)) returning id into v_id;
  else
    update content_blocks set type=p_type,title=p_title,body=p_body,extra=p_extra,sort=coalesce(p_sort,0),published=coalesce(p_published,true) where id=p_id returning id into v_id;
  end if;
  return v_id;
end $$;
create function public.admin_delete_content(p_id bigint) returns void language plpgsql security definer set search_path=public as $$
begin if not is_admin() then raise exception 'Not authorized'; end if; delete from content_blocks where id=p_id; end $$;

create function public.submit_contact_message(p_name text,p_email text,p_subject text,p_body text) returns void language sql security definer set search_path=public as
 $$ insert into messages(name,email,subject,body) values (p_name,p_email,p_subject,p_body) $$;
create function public.admin_update_message(p_id bigint,p_status text) returns void language plpgsql security definer set search_path=public as $$
begin if not is_staff() then raise exception 'Not authorized'; end if; update messages set status=p_status where id=p_id; end $$;

create function public.admin_set_role(p_user uuid,p_role text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not is_admin() then raise exception 'Not authorized'; end if;
  if p_user=auth.uid() then raise exception 'You cannot change your own role'; end if;
  update profiles set role=p_role where id=p_user;
  perform log_action('set_role',p_user::text,jsonb_build_object('role',p_role));
end $$;

create function public.mark_notification_read(p_id bigint) returns void language sql security definer set search_path=public as
 $$ update notifications set read=true where id=p_id and user_id=auth.uid() $$;

create function public.check_login_lock(p_email text) returns boolean language sql security definer set search_path=public stable as
 $$ select count(*)>=5 from failed_logins where email=p_email and created_at > now()-interval '15 minutes' $$;
create function public.record_failed_login(p_email text) returns void language sql security definer set search_path=public as
 $$ insert into failed_logins(email) values (p_email) $$;

create function public.create_otp() returns text language plpgsql security definer set search_path=public as $$
declare v_code text;
begin
  if auth.uid() is null then raise exception 'Please log in'; end if;
  v_code := lpad((floor(random()*1000000))::int::text,6,'0');
  insert into otp_codes(user_id,code,expires_at) values (auth.uid(),v_code,now()+interval '5 minutes');
  return v_code;
end $$;
create function public.verify_otp(p_code text) returns boolean language plpgsql security definer set search_path=public as $$
declare ok boolean;
begin
  select exists(select 1 from otp_codes where user_id=auth.uid() and code=p_code and not used and expires_at>now()) into ok;
  if ok then update otp_codes set used=true where user_id=auth.uid() and code=p_code; end if;
  return ok;
end $$;

-- To create the first admin: create a user under Auth > Users, then run:
-- update public.profiles set role='admin' where email='your@email.com';
