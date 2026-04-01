create extension if not exists pgcrypto;

create schema if not exists platform;

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'client_status'
      and n.nspname = 'platform'
  ) then
    create type platform.client_status as enum ('trial', 'active', 'suspended', 'revoked');
  end if;

  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'live_class_status'
      and n.nspname = 'platform'
  ) then
    create type platform.live_class_status as enum ('draft', 'scheduled', 'live', 'completed', 'cancelled');
  end if;
end $$;

create table if not exists platform.tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  display_name text not null,
  legal_name text,
  plan_code text not null default 'trial',
  status platform.client_status not null default 'trial',
  primary_domain text unique,
  schema_name text not null unique,
  logo_url text,
  theme jsonb not null default '{}'::jsonb,
  enabled_modules jsonb not null default '[]'::jsonb,
  monthly_recurring_revenue integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  revoked_at timestamptz
);

alter table if exists platform.tenants alter column plan_code set default 'trial';
alter table if exists platform.tenants add column if not exists monthly_recurring_revenue integer not null default 0;
update platform.tenants
set plan_code = 'scale'
where plan_code = 'growth';

create table if not exists platform.domain_mappings (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references platform.tenants(id) on delete cascade,
  domain_name text not null unique,
  domain_type text not null check (domain_type in ('subdomain', 'custom')),
  ssl_status text not null default 'pending',
  verification_status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists platform.service_modules (
  code text primary key,
  name text not null,
  description text not null
);

insert into platform.service_modules (code, name, description)
values
  ('courses', 'Courses', 'Recorded and structured course delivery'),
  ('live_classes', 'Live Classes', 'Interactive live teaching sessions'),
  ('test_series', 'Test Series', 'Mock tests and quizzes'),
  ('pdf_library', 'PDF Library', 'Notes, PDFs, and study material delivery'),
  ('blogs_feed', 'Blogs & Feed', 'Announcements, feed, and content marketing'),
  ('commerce', 'Commerce', 'Payments, coupons, and access sales')
on conflict (code) do nothing;

create table if not exists platform.tenant_modules (
  tenant_id uuid not null references platform.tenants(id) on delete cascade,
  module_code text not null references platform.service_modules(code),
  enabled boolean not null default true,
  configured_by uuid,
  created_at timestamptz not null default now(),
  primary key (tenant_id, module_code)
);

create table if not exists platform.tenant_branding (
  tenant_id uuid primary key references platform.tenants(id) on delete cascade,
  app_name text not null,
  logo_url text,
  favicon_url text,
  primary_color text not null default '#0f766e',
  secondary_color text not null default '#1d4ed8',
  support_email text,
  support_phone text,
  hero_heading text,
  hero_subheading text,
  updated_at timestamptz not null default now()
);

alter table if exists platform.tenant_branding add column if not exists primary_label text;
alter table if exists platform.tenant_branding add column if not exists secondary_label text;
alter table if exists platform.tenant_branding add column if not exists tagline text;
alter table if exists platform.tenant_branding add column if not exists logo_text text;
alter table if exists platform.tenant_branding add column if not exists logo_asset_path text;
alter table if exists platform.tenant_branding add column if not exists logo_background_color text default '#E3F2FD';
alter table if exists platform.tenant_branding add column if not exists logo_foreground_color text default '#1565C0';
alter table if exists platform.tenant_branding add column if not exists share_message text;
alter table if exists platform.tenant_branding add column if not exists youtube_url text;
alter table if exists platform.tenant_branding add column if not exists social_links_url text;
alter table if exists platform.tenant_branding add column if not exists terms_url text;
alter table if exists platform.tenant_branding add column if not exists privacy_url text;

create table if not exists platform.tenant_course_governance (
  tenant_id uuid primary key references platform.tenants(id) on delete cascade,
  subscription_label text not null default 'Open catalog',
  can_manage_courses boolean not null default true,
  restrict_goals boolean not null default false,
  allowed_goals jsonb not null default '[]'::jsonb,
  restrict_course_types boolean not null default false,
  allowed_course_types jsonb not null default '[]'::jsonb,
  restrict_visibilities boolean not null default false,
  allowed_visibilities jsonb not null default '[]'::jsonb,
  max_courses integer,
  updated_at timestamptz not null default now(),
  check (max_courses is null or max_courses > 0)
);

create table if not exists platform.platform_admins (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('owner', 'sales', 'support', 'ops')),
  created_at timestamptz not null default now()
);

create table if not exists platform.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_type text not null,
  actor_id uuid,
  tenant_id uuid references platform.tenants(id) on delete set null,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function platform.to_schema_name(tenant_slug text)
returns text
language sql
immutable
as $$
  select 'tenant_' || regexp_replace(lower(tenant_slug), '[^a-z0-9]+', '_', 'g');
$$;

create or replace function platform.provision_tenant_schema(tenant_slug text)
returns text
language plpgsql
as $$
declare
  target_schema text := platform.to_schema_name(tenant_slug);
begin
  execute format('create schema if not exists %I', target_schema);

  execute format(
    'create table if not exists %I.users (
       id uuid primary key default gen_random_uuid(),
       email text not null unique,
       full_name text not null,
       role text not null check (role in (''student'', ''teacher'', ''admin'')),
       created_at timestamptz not null default now()
     )',
    target_schema
  );

  execute format(
    'create table if not exists %I.courses (
       id uuid primary key default gen_random_uuid(),
       title text not null,
       description text,
       course_type text not null check (course_type in (''recorded'', ''live'', ''hybrid'', ''test_series'')),
       price_inr integer not null default 0,
       visibility text not null default ''draft'',
       created_at timestamptz not null default now(),
       updated_at timestamptz not null default now()
     )',
    target_schema
  );

  execute format('alter table if exists %I.courses add column if not exists subtitle text', target_schema);
  execute format('alter table if exists %I.courses add column if not exists summary text', target_schema);
  execute format('alter table if exists %I.courses add column if not exists educator_name text', target_schema);
  execute format('alter table if exists %I.courses add column if not exists timetable_text text', target_schema);
  execute format('alter table if exists %I.courses add column if not exists goal text', target_schema);
  execute format('alter table if exists %I.courses add column if not exists landing_url text', target_schema);
  execute format('alter table if exists %I.courses add column if not exists badge text', target_schema);
  execute format('alter table if exists %I.courses add column if not exists is_free boolean not null default false', target_schema);
  execute format('alter table if exists %I.courses add column if not exists is_enrolled boolean not null default false', target_schema);
  execute format('alter table if exists %I.courses add column if not exists updated_at timestamptz not null default now()', target_schema);

  execute format(
    'create table if not exists %I.lessons (
       id uuid primary key default gen_random_uuid(),
       course_id uuid not null references %I.courses(id) on delete cascade,
       title text not null,
       content_type text not null check (content_type in (''video'', ''pdf'', ''note'', ''quiz'', ''link'')),
       asset_url text,
       sort_order integer not null default 0,
       created_at timestamptz not null default now()
     )',
    target_schema,
    target_schema
  );

  execute format(
    'create table if not exists %I.materials (
       id uuid primary key default gen_random_uuid(),
       course_id uuid references %I.courses(id) on delete set null,
       title text not null,
       material_type text not null check (material_type in (''pdf'', ''video'', ''attachment'', ''note'')),
       storage_key text not null,
       is_downloadable boolean not null default false,
       created_at timestamptz not null default now()
     )',
    target_schema,
    target_schema
  );

  execute format('alter table if exists %I.materials add column if not exists asset_url text', target_schema);
  execute format('alter table if exists %I.materials add column if not exists visibility text not null default ''batch''', target_schema);

  execute format(
    'create table if not exists %I.live_classes (
       id uuid primary key default gen_random_uuid(),
       course_id uuid references %I.courses(id) on delete set null,
       title text not null,
       provider text not null,
       start_at timestamptz not null,
       end_at timestamptz not null,
       instructor_name text not null,
       meeting_url text,
       recording_url text,
       status platform.live_class_status not null default ''scheduled'',
       created_at timestamptz not null default now()
     )',
    target_schema,
    target_schema
  );

  execute format(
    'create table if not exists %I.live_class_attendees (
       id uuid primary key default gen_random_uuid(),
       live_class_id uuid not null references %I.live_classes(id) on delete cascade,
       user_id uuid not null references %I.users(id) on delete cascade,
       attendance_state text not null default ''invited'',
       joined_at timestamptz,
       left_at timestamptz
     )',
    target_schema,
    target_schema,
    target_schema
  );

  execute format(
    'create table if not exists %I.announcements (
       id uuid primary key default gen_random_uuid(),
       title text not null,
       body text not null,
       audience text not null default ''all'',
       published_at timestamptz not null default now()
     )',
    target_schema
  );

  execute format(
    'alter table if exists %I.announcements add column if not exists announcement_type text not null default ''notice'' check (announcement_type in (''notice'', ''notification''))',
    target_schema
  );

  return target_schema;
end;
$$;
insert into platform.tenants (
  slug,
  display_name,
  legal_name,
  plan_code,
  status,
  primary_domain,
  schema_name,
  logo_url,
  theme,
  enabled_modules,
  monthly_recurring_revenue
)
values
  (
    'demo',
    'Prime Global Studies',
    'Prime Global Studies',
    'scale',
    'active',
    'demo.lms.localtest.me',
    platform.to_schema_name('demo'),
    null,
    '{"primaryColor":"#2196F3","accentColor":"#F59E0B"}'::jsonb,
    '["courses","live_classes","test_series","pdf_library","blogs_feed"]'::jsonb,
    500000
  ),
  (
    'sachinacademy',
    'Sachin Academy',
    'Sachin Academy',
    'scale',
    'active',
    'sachinacademy.classx.co.in',
    platform.to_schema_name('sachinacademy'),
    null,
    '{"primaryColor":"#1d4ed8","accentColor":"#EF6C00"}'::jsonb,
    '["courses","live_classes","test_series","pdf_library","commerce","blogs_feed"]'::jsonb,
    500000
  ),
  (
    'rojgarwithankit',
    'Rojgar With Ankit',
    'Rojgar With Ankit',
    'enterprise',
    'active',
    'rojgarwithankit.co.in',
    platform.to_schema_name('rojgarwithankit'),
    null,
    '{"primaryColor":"#15803d","accentColor":"#F59E0B"}'::jsonb,
    '["courses","live_classes","test_series","pdf_library","commerce","blogs_feed"]'::jsonb,
    780000
  )
on conflict (slug) do update set
  display_name = excluded.display_name,
  legal_name = excluded.legal_name,
  plan_code = excluded.plan_code,
  status = excluded.status,
  primary_domain = excluded.primary_domain,
  schema_name = excluded.schema_name,
  logo_url = excluded.logo_url,
  theme = excluded.theme,
  enabled_modules = excluded.enabled_modules,
  monthly_recurring_revenue = excluded.monthly_recurring_revenue,
  updated_at = now();

insert into platform.tenant_branding (
  tenant_id,
  app_name,
  logo_url,
  primary_color,
  secondary_color,
  support_email,
  primary_label,
  secondary_label,
  tagline,
  logo_text,
  logo_asset_path,
  logo_background_color,
  logo_foreground_color,
  share_message,
  youtube_url,
  social_links_url,
  terms_url,
  privacy_url,
  hero_heading,
  hero_subheading
)
select
  t.id,
  seed.app_name,
  seed.logo_url,
  seed.primary_color,
  seed.secondary_color,
  seed.support_email,
  seed.primary_label,
  seed.secondary_label,
  seed.tagline,
  seed.logo_text,
  seed.logo_asset_path,
  seed.logo_background_color,
  seed.logo_foreground_color,
  seed.share_message,
  seed.youtube_url,
  seed.social_links_url,
  seed.terms_url,
  seed.privacy_url,
  seed.hero_heading,
  seed.hero_subheading
from (
  values
    (
      'demo',
      'Prime Global Studies',
      null::text,
      '#2196F3',
      '#F59E0B',
      'support@primeglobalstudies.com',
      'PRIME',
      'Global Studies',
      'Live classes, notes, tests, and coaching in one learner app.',
      'P',
      null::text,
      '#E3F2FD',
      '#1E88E5',
      'Join Prime Global Studies and prepare smarter with our learner app.',
      'https://www.youtube.com/@primeglobalstudies',
      'https://primeglobalstudies.com/social',
      'https://example.com/terms',
      'https://example.com/privacy',
      'Prime Global Studies',
      'Live classes, notes, tests, and coaching in one learner app.'
    ),
    (
      'sachinacademy',
      'Sachin Academy',
      null::text,
      '#1d4ed8',
      '#EF6C00',
      'support@sachinacademy.classx.co.in',
      'SACHIN',
      'Academy',
      'Focused preparation with live teaching, PDFs, and practice.',
      'SA',
      null::text,
      '#FFF3E0',
      '#EF6C00',
      'Join Sachin Academy for live classes, PDFs, and test series.',
      'https://www.youtube.com/@sachinacademy',
      'https://sachinacademy.classx.co.in/social',
      'https://example.com/terms',
      'https://example.com/privacy',
      'Sachin Academy',
      'Focused preparation with live teaching, PDFs, and practice.'
    ),
    (
      'rojgarwithankit',
      'Rojgar With Ankit',
      null::text,
      '#15803d',
      '#F59E0B',
      'support@rojgarwithankit.co.in',
      'ROJGAR',
      'With Ankit',
      'Job-focused preparation for current affairs and government exams.',
      'RA',
      null::text,
      '#E8F5E9',
      '#2E7D32',
      'Prepare for jobs and government exams with Rojgar With Ankit.',
      'https://www.youtube.com/@rojgarwithankit',
      'https://rojgarwithankit.co.in/social',
      'https://example.com/terms',
      'https://example.com/privacy',
      'Rojgar With Ankit',
      'Job-focused preparation for current affairs and government exams.'
    )
) as seed(
  slug,
  app_name,
  logo_url,
  primary_color,
  secondary_color,
  support_email,
  primary_label,
  secondary_label,
  tagline,
  logo_text,
  logo_asset_path,
  logo_background_color,
  logo_foreground_color,
  share_message,
  youtube_url,
  social_links_url,
  terms_url,
  privacy_url,
  hero_heading,
  hero_subheading
)
join platform.tenants t on t.slug = seed.slug
on conflict (tenant_id) do update set
  app_name = excluded.app_name,
  logo_url = excluded.logo_url,
  primary_color = excluded.primary_color,
  secondary_color = excluded.secondary_color,
  support_email = excluded.support_email,
  primary_label = excluded.primary_label,
  secondary_label = excluded.secondary_label,
  tagline = excluded.tagline,
  logo_text = excluded.logo_text,
  logo_asset_path = excluded.logo_asset_path,
  logo_background_color = excluded.logo_background_color,
  logo_foreground_color = excluded.logo_foreground_color,
  share_message = excluded.share_message,
  youtube_url = excluded.youtube_url,
  social_links_url = excluded.social_links_url,
  terms_url = excluded.terms_url,
  privacy_url = excluded.privacy_url,
  hero_heading = excluded.hero_heading,
  hero_subheading = excluded.hero_subheading,
  updated_at = now();

insert into platform.tenant_course_governance (
  tenant_id,
  subscription_label,
  can_manage_courses,
  restrict_goals,
  allowed_goals,
  restrict_course_types,
  allowed_course_types,
  restrict_visibilities,
  allowed_visibilities,
  max_courses,
  updated_at
)
select
  t.id,
  seed.subscription_label,
  seed.can_manage_courses,
  seed.restrict_goals,
  seed.allowed_goals::jsonb,
  seed.restrict_course_types,
  seed.allowed_course_types::jsonb,
  seed.restrict_visibilities,
  seed.allowed_visibilities::jsonb,
  seed.max_courses,
  now()
from (
  values
    (
      'demo',
      'Scale science subscription',
      true,
      true,
      '["NEET/JEE","UPSC"]',
      true,
      '["recorded","live","hybrid","test_series"]',
      true,
      '["public","batch","paid"]',
      12
    ),
    (
      'sachinacademy',
      'Scale SSC subscription',
      true,
      true,
      '["SSC","Banking"]',
      true,
      '["recorded","live","test_series"]',
      true,
      '["public","batch","paid"]',
      12
    ),
    (
      'rojgarwithankit',
      'Enterprise jobs subscription',
      true,
      true,
      '["Govt Jobs","SSC","Banking"]',
      true,
      '["recorded","live","hybrid","test_series"]',
      true,
      '["public","batch","paid"]',
      40
    )
) as seed(
  slug,
  subscription_label,
  can_manage_courses,
  restrict_goals,
  allowed_goals,
  restrict_course_types,
  allowed_course_types,
  restrict_visibilities,
  allowed_visibilities,
  max_courses
)
join platform.tenants t on t.slug = seed.slug
on conflict (tenant_id) do update set
  subscription_label = excluded.subscription_label,
  can_manage_courses = excluded.can_manage_courses,
  restrict_goals = excluded.restrict_goals,
  allowed_goals = excluded.allowed_goals,
  restrict_course_types = excluded.restrict_course_types,
  allowed_course_types = excluded.allowed_course_types,
  restrict_visibilities = excluded.restrict_visibilities,
  allowed_visibilities = excluded.allowed_visibilities,
  max_courses = excluded.max_courses,
  updated_at = now();

select platform.provision_tenant_schema('demo');
select platform.provision_tenant_schema('sachinacademy');
select platform.provision_tenant_schema('rojgarwithankit');

insert into tenant_demo.courses (
  id,
  title,
  subtitle,
  summary,
  description,
  educator_name,
  timetable_text,
  course_type,
  price_inr,
  visibility,
  goal,
  landing_url,
  badge,
  is_free,
  is_enrolled
)
values
  (
    '11111111-1111-1111-1111-111111111101',
    'NEET/JEE Foundation Batch',
    'Recorded + live hybrid program',
    'A structured starter batch for physics, chemistry, and mathematics.',
    'A structured starter batch for physics, chemistry, and mathematics.',
    'Prime Faculty Team',
    'Mon, Wed, Fri · 6:00 PM to 8:00 PM',
    'hybrid',
    25000,
    'paid',
    'NEET/JEE',
    'https://demo.lms.localtest.me/courses/neet-foundation',
    'Popular',
    false,
    true
  ),
  (
    '11111111-1111-1111-1111-111111111102',
    'Daily Free Science Class',
    'Live daily revision',
    'Short free classes for revision and concept clarity.',
    'Short free classes for revision and concept clarity.',
    'Prime Faculty Team',
    'Daily · 7:00 AM to 8:00 AM',
    'live',
    0,
    'public',
    'NEET/JEE',
    'https://demo.lms.localtest.me/courses/free-science-class',
    'Free',
    true,
    false
  ),
  (
    '11111111-1111-1111-1111-111111111103',
    'Weekly Mock Test Series',
    'Goal-based test pack',
    'Timed mocks with explanations for weekly evaluation.',
    'Timed mocks with explanations for weekly evaluation.',
    'Prime Exam Cell',
    'Every Sunday · 10:00 AM to 1:00 PM',
    'test_series',
    1999,
    'paid',
    'NEET/JEE',
    'https://demo.lms.localtest.me/courses/mock-test-series',
    'Tests',
    false,
    true
  )
on conflict (id) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  summary = excluded.summary,
  description = excluded.description,
  educator_name = excluded.educator_name,
  timetable_text = excluded.timetable_text,
  course_type = excluded.course_type,
  price_inr = excluded.price_inr,
  visibility = excluded.visibility,
  goal = excluded.goal,
  landing_url = excluded.landing_url,
  badge = excluded.badge,
  is_free = excluded.is_free,
  is_enrolled = excluded.is_enrolled;

insert into tenant_sachinacademy.courses (
  id,
  title,
  subtitle,
  summary,
  description,
  educator_name,
  timetable_text,
  course_type,
  price_inr,
  visibility,
  goal,
  landing_url,
  badge,
  is_free,
  is_enrolled
)
values
  (
    '22222222-2222-2222-2222-222222222201',
    'SSC Complete Batch',
    'Recorded course with doubt support',
    'Full SSC preparation with notes, recorded lessons, and live revision.',
    'Full SSC preparation with notes, recorded lessons, and live revision.',
    'Sachin Sir',
    'Tue, Thu, Sat · 8:00 PM to 9:30 PM',
    'recorded',
    8999,
    'paid',
    'SSC',
    'https://sachinacademy.classx.co.in/courses/ssc-complete-batch',
    'Best Seller',
    false,
    true
  ),
  (
    '22222222-2222-2222-2222-222222222202',
    'Maths Marathon Live',
    'Night revision live class',
    'Fast revision sessions for high-yield maths topics.',
    'Fast revision sessions for high-yield maths topics.',
    'Sachin Sir',
    'Daily · 9:00 PM to 10:00 PM',
    'live',
    0,
    'public',
    'SSC',
    'https://sachinacademy.classx.co.in/courses/maths-marathon-live',
    'Live',
    true,
    false
  )
on conflict (id) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  summary = excluded.summary,
  description = excluded.description,
  educator_name = excluded.educator_name,
  timetable_text = excluded.timetable_text,
  course_type = excluded.course_type,
  price_inr = excluded.price_inr,
  visibility = excluded.visibility,
  goal = excluded.goal,
  landing_url = excluded.landing_url,
  badge = excluded.badge,
  is_free = excluded.is_free,
  is_enrolled = excluded.is_enrolled;

insert into tenant_rojgarwithankit.courses (
  id,
  title,
  subtitle,
  summary,
  description,
  educator_name,
  timetable_text,
  course_type,
  price_inr,
  visibility,
  goal,
  landing_url,
  badge,
  is_free,
  is_enrolled
)
values
  (
    '33333333-3333-3333-3333-333333333301',
    'Reasoning Recorded Batch',
    'Recorded reasoning masterclasses',
    'Topic-wise reasoning lessons for competitive exams.',
    'Topic-wise reasoning lessons for competitive exams.',
    'Ankit Sir',
    'Mon to Fri · 6:30 PM to 7:30 PM',
    'recorded',
    4999,
    'paid',
    'Govt Jobs',
    'https://rojgarwithankit.co.in/courses/reasoning-recorded-batch',
    'Recorded',
    false,
    true
  ),
  (
    '33333333-3333-3333-3333-333333333302',
    'Govt Jobs Test Series',
    'Full practice pack',
    'Mock tests and quizzes for job-oriented preparation.',
    'Mock tests and quizzes for job-oriented preparation.',
    'Ankit Exam Desk',
    'Saturday · 11:00 AM to 1:00 PM',
    'test_series',
    1499,
    'paid',
    'Govt Jobs',
    'https://rojgarwithankit.co.in/courses/govt-jobs-test-series',
    'Tests',
    false,
    true
  )
on conflict (id) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  summary = excluded.summary,
  description = excluded.description,
  educator_name = excluded.educator_name,
  timetable_text = excluded.timetable_text,
  course_type = excluded.course_type,
  price_inr = excluded.price_inr,
  visibility = excluded.visibility,
  goal = excluded.goal,
  landing_url = excluded.landing_url,
  badge = excluded.badge,
  is_free = excluded.is_free,
  is_enrolled = excluded.is_enrolled;

insert into tenant_demo.materials (
  id,
  course_id,
  title,
  material_type,
  storage_key,
  asset_url,
  visibility,
  is_downloadable
)
values
  (
    '41111111-1111-1111-1111-111111111101',
    '11111111-1111-1111-1111-111111111101',
    'NEET Weekly Revision Notes',
    'pdf',
    'https://demo.lms.localtest.me/materials/neet-weekly-revision-notes.pdf',
    'https://demo.lms.localtest.me/materials/neet-weekly-revision-notes.pdf',
    'public',
    true
  ),
  (
    '41111111-1111-1111-1111-111111111102',
    '11111111-1111-1111-1111-111111111101',
    'Chemistry Recorded Revision',
    'video',
    'https://demo.lms.localtest.me/materials/chemistry-recorded-revision',
    'https://demo.lms.localtest.me/materials/chemistry-recorded-revision',
    'batch',
    false
  )
on conflict (id) do update set
  course_id = excluded.course_id,
  title = excluded.title,
  material_type = excluded.material_type,
  storage_key = excluded.storage_key,
  asset_url = excluded.asset_url,
  visibility = excluded.visibility,
  is_downloadable = excluded.is_downloadable;

insert into tenant_sachinacademy.materials (
  id,
  course_id,
  title,
  material_type,
  storage_key,
  asset_url,
  visibility,
  is_downloadable
)
values
  (
    '42222222-2222-2222-2222-222222222201',
    null,
    'Weekly Current Affairs PDF',
    'pdf',
    'https://sachinacademy.classx.co.in/materials/weekly-current-affairs.pdf',
    'https://sachinacademy.classx.co.in/materials/weekly-current-affairs.pdf',
    'public',
    true
  )
on conflict (id) do update set
  title = excluded.title,
  material_type = excluded.material_type,
  storage_key = excluded.storage_key,
  asset_url = excluded.asset_url,
  visibility = excluded.visibility,
  is_downloadable = excluded.is_downloadable;

insert into tenant_rojgarwithankit.materials (
  id,
  course_id,
  title,
  material_type,
  storage_key,
  asset_url,
  visibility,
  is_downloadable
)
values
  (
    '43333333-3333-3333-3333-333333333301',
    '33333333-3333-3333-3333-333333333301',
    'Reasoning Class Recording 05',
    'video',
    'https://rojgarwithankit.co.in/materials/reasoning-class-recording-05',
    'https://rojgarwithankit.co.in/materials/reasoning-class-recording-05',
    'paid',
    false
  )
on conflict (id) do update set
  course_id = excluded.course_id,
  title = excluded.title,
  material_type = excluded.material_type,
  storage_key = excluded.storage_key,
  asset_url = excluded.asset_url,
  visibility = excluded.visibility,
  is_downloadable = excluded.is_downloadable;

insert into tenant_demo.live_classes (
  id,
  course_id,
  title,
  provider,
  start_at,
  end_at,
  instructor_name,
  meeting_url,
  status
)
values
  (
    '51111111-1111-1111-1111-111111111101',
    '11111111-1111-1111-1111-111111111101',
    'NEET Physics Live Clinic',
    'zoom',
    '2026-03-31T19:00:00+05:30',
    '2026-03-31T20:00:00+05:30',
    'Prime Physics Team',
    'https://demo.lms.localtest.me/live/neet-physics-clinic',
    'scheduled'
  ),
  (
    '51111111-1111-1111-1111-111111111102',
    null,
    'Free Biology Doubt Session',
    'youtube-live',
    '2026-04-01T18:00:00+05:30',
    '2026-04-01T18:45:00+05:30',
    'Prime Biology Team',
    'https://www.youtube.com/@primeglobalstudies/live',
    'scheduled'
  )
on conflict (id) do update set
  course_id = excluded.course_id,
  title = excluded.title,
  provider = excluded.provider,
  start_at = excluded.start_at,
  end_at = excluded.end_at,
  instructor_name = excluded.instructor_name,
  meeting_url = excluded.meeting_url,
  status = excluded.status;

insert into tenant_sachinacademy.live_classes (
  id,
  course_id,
  title,
  provider,
  start_at,
  end_at,
  instructor_name,
  meeting_url,
  status
)
values
  (
    '52222222-2222-2222-2222-222222222201',
    '22222222-2222-2222-2222-222222222202',
    'Maths Marathon',
    'zoom',
    '2026-03-31T20:30:00+05:30',
    '2026-03-31T21:30:00+05:30',
    'Sachin Sir',
    'https://example.com/live/maths-marathon',
    'scheduled'
  )
on conflict (id) do update set
  course_id = excluded.course_id,
  title = excluded.title,
  provider = excluded.provider,
  start_at = excluded.start_at,
  end_at = excluded.end_at,
  instructor_name = excluded.instructor_name,
  meeting_url = excluded.meeting_url,
  status = excluded.status;

insert into tenant_rojgarwithankit.live_classes (
  id,
  course_id,
  title,
  provider,
  start_at,
  end_at,
  instructor_name,
  meeting_url,
  status
)
values
  (
    '53333333-3333-3333-3333-333333333301',
    null,
    'Daily Job Update Live',
    'google-meet',
    '2026-04-01T19:00:00+05:30',
    '2026-04-01T20:00:00+05:30',
    'Ankit Sir',
    'https://example.com/live/job-update',
    'scheduled'
  )
on conflict (id) do update set
  title = excluded.title,
  provider = excluded.provider,
  start_at = excluded.start_at,
  end_at = excluded.end_at,
  instructor_name = excluded.instructor_name,
  meeting_url = excluded.meeting_url,
  status = excluded.status;

insert into tenant_demo.announcements (
  id,
  title,
  body,
  announcement_type,
  audience,
  published_at
)
values
  (
    '61111111-1111-1111-1111-111111111101',
    'Platform notice',
    'Daily quizzes unlock at 6:00 AM.',
    'notice',
    'all',
    '2026-03-30T06:00:00+05:30'
  ),
  (
    '61111111-1111-1111-1111-111111111102',
    'Mock test available',
    'Your new test series is ready.',
    'notification',
    'all',
    '2026-03-30T08:30:00+05:30'
  ),
  (
    '61111111-1111-1111-1111-111111111103',
    'Live class reminder',
    'Current affairs live starts at 7:00 PM.',
    'notification',
    'all',
    '2026-03-30T10:00:00+05:30'
  )
on conflict (id) do update set
  title = excluded.title,
  body = excluded.body,
  announcement_type = excluded.announcement_type,
  audience = excluded.audience,
  published_at = excluded.published_at;

insert into tenant_sachinacademy.announcements (
  id,
  title,
  body,
  announcement_type,
  audience,
  published_at
)
values
  (
    '62222222-2222-2222-2222-222222222201',
    'Batch update',
    'SSC Complete Batch revision test opens tonight.',
    'notice',
    'all',
    '2026-03-30T18:00:00+05:30'
  ),
  (
    '62222222-2222-2222-2222-222222222202',
    'Live reminder',
    'Maths Marathon starts at 8:30 PM.',
    'notification',
    'all',
    '2026-03-31T19:45:00+05:30'
  )
on conflict (id) do update set
  title = excluded.title,
  body = excluded.body,
  announcement_type = excluded.announcement_type,
  audience = excluded.audience,
  published_at = excluded.published_at;

insert into tenant_rojgarwithankit.announcements (
  id,
  title,
  body,
  announcement_type,
  audience,
  published_at
)
values
  (
    '63333333-3333-3333-3333-333333333301',
    'Job alert board',
    'New government vacancy discussion is now live in the app.',
    'notice',
    'all',
    '2026-03-31T09:00:00+05:30'
  ),
  (
    '63333333-3333-3333-3333-333333333302',
    'Daily live reminder',
    'Daily Job Update Live begins at 7:00 PM.',
    'notification',
    'all',
    '2026-04-01T18:15:00+05:30'
  )
on conflict (id) do update set
  title = excluded.title,
  body = excluded.body,
  announcement_type = excluded.announcement_type,
  audience = excluded.audience,
  published_at = excluded.published_at;

