-- نظام إدارة محتوى الموقع — يخزّن كل نصوص وإعدادات الواجهة القابلة للتحرير من لوحة الأدمن
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- القراءة للجميع (محتوى عام غير حساس)
create policy "site_content_public_read" on public.site_content
  for select using (true);

-- الكتابة للأدمن فقط
create policy "site_content_admin_write" on public.site_content
  for insert with check (public.has_role(auth.uid(), 'admin'));

create policy "site_content_admin_update" on public.site_content
  for update using (public.has_role(auth.uid(), 'admin'));

create policy "site_content_admin_delete" on public.site_content
  for delete using (public.has_role(auth.uid(), 'admin'));
