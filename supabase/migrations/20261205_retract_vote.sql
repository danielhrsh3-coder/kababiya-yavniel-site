-- לאפשר ללקוח לבטל או לשנות את הדירוג שלו (רק אם יש לו את המזהה האקראי של ההצבעה, שנשמר במכשיר שלו).
-- ללקוחות אין הרשאת קריאה לטבלה, ולכן אי אפשר לנחש או לרשום מזהים של אחרים.
create or replace function public.retract_vote(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.dish_votes where id = p_id;
$$;
revoke execute on function public.retract_vote(uuid) from public;
grant execute on function public.retract_vote(uuid) to anon, authenticated;
