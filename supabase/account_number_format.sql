-- =====================================================================
-- Official account number format (run once in Supabase SQL Editor)
--
--   BBB  TT  SSSSSSS  C        (13 digits, example: 101-10-1000001-8)
--   |    |   |        '-- check digit (Luhn) - catches typing mistakes
--   |    |   '----------- 7-digit running serial number
--   |    '--------------- product code: 10 = Savings, 20 = Current
--   '-------------------- branch code: 101 = Head Office
--
-- Existing accounts keep their old numbers. Only NEW accounts use this format.
-- =====================================================================
create sequence if not exists public.acc_serial start 1000001 minvalue 1000001;

create or replace function public.luhn_check_digit(p_base text) returns int
language plpgsql immutable as $$
declare i int; d int; s int := 0; dbl boolean := true;
begin
  for i in reverse length(p_base)..1 loop
    d := substr(p_base, i, 1)::int;
    if dbl then d := d * 2; if d > 9 then d := d - 9; end if; end if;
    s := s + d; dbl := not dbl;
  end loop;
  return (10 - (s % 10)) % 10;
end $$;

drop function if exists public.gen_acc_no();

create or replace function public.gen_acc_no(p_type text default 'savings') returns text
language plpgsql set search_path = public as $$
declare v_base text; v_no text; v_code text := case when p_type = 'current' then '20' else '10' end;
begin
  loop
    v_base := '101' || v_code || nextval('public.acc_serial')::text;
    v_no := v_base || public.luhn_check_digit(v_base)::text;
    exit when not exists (select 1 from accounts where acc_no = v_no);
  end loop;
  return v_no;
end $$;

create or replace function public.admin_open_account(p_user uuid, p_type text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if not is_admin() then raise exception 'Not authorized'; end if;
  insert into accounts(user_id, type, acc_no) values (p_user, p_type, gen_acc_no(p_type)) returning id into v_id;
  insert into cards(account_id, last4) values (v_id, lpad((floor(random()*10000))::int::text, 4, '0'));
  perform log_action('open_account', v_id::text, jsonb_build_object('user', p_user, 'type', p_type));
  return v_id;
end $$;

-- quick test: should return a 13-digit number
select public.gen_acc_no('savings') as sample_savings, public.gen_acc_no('current') as sample_current;
