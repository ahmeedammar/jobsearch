create table profiles (
  id uuid primary key references auth.users on delete cascade,
  email text, full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table jobs (
  id uuid primary key default gen_random_uuid(),
  source text not null, external_id text not null,
  title text not null, company text not null, description text not null default '',
  location text, country text,
  remote_type text check (remote_type in ('remote','hybrid','onsite')),
  is_worldwide boolean, eligible_regions text[] not null default '{}',
  employment_type text, seniority text,
  salary_min numeric, salary_max numeric, currency text,
  salary_period text check (salary_period in ('hour','day','month','year')),
  technologies text[] not null default '{}',
  published_at timestamptz,
  original_url text not null check (original_url ~ '^https?://'),
  canonical_url text not null unique,
  fingerprint text not null,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('active','expired','unknown')),
  search tsvector generated always as
    (to_tsvector('english', title || ' ' || company || ' ' || description)) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, external_id)
);
create index on jobs using gin (search);
create index on jobs using gin (technologies);
create index on jobs (status, published_at desc);
create index on jobs (fingerprint);

-- every provider listing that resolved to a job
create table job_sources (
  source text not null, external_id text not null,
  job_id uuid not null references jobs on delete cascade,
  url text not null, last_seen_at timestamptz not null default now(),
  primary key (source, external_id)
);
create index on job_sources (job_id);

create table saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  job_id uuid not null references jobs on delete cascade,
  priority smallint not null default 2 check (priority between 1 and 3),
  notes text, saved_at timestamptz not null default now(),
  unique (user_id, job_id)
);
create table applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  job_id uuid not null references jobs on delete restrict,
  status text not null default 'interested'
    check (status in ('interested','applied','interview','offer','rejected','archived')),
  applied_at timestamptz, interview_date timestamptz, notes text,
  updated_at timestamptz not null default now(),
  unique (user_id, job_id)
);
create table application_events (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications on delete cascade,
  user_id uuid not null references profiles on delete cascade,
  status text not null, created_at timestamptz not null default now()
);
create table hidden_jobs (
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  job_id uuid not null references jobs on delete cascade,
  primary key (user_id, job_id)
);
create table user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid() references profiles on delete cascade,
  professional_title text, years_experience smallint,
  preferred_titles text[] not null default '{}',
  preferred_technologies text[] not null default '{}',
  excluded_keywords text[] not null default '{}',
  preferred_locations text[] not null default '{}',
  preferred_companies text[] not null default '{}',
  remote_preference text, seniority text,
  employment_types text[] not null default '{}',
  minimum_salary numeric, currency text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table filter_presets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  name text not null, query text not null
);
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  title text not null, message text not null, type text not null,
  read_at timestamptz, created_at timestamptz not null default now()
);
create index on notifications (user_id, created_at desc);
create table provider_sync_logs (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  status text not null check (status in ('running','success','error','skipped')),
  jobs_fetched int not null default 0, jobs_inserted int not null default 0,
  jobs_updated int not null default 0, error_message text,
  started_at timestamptz not null default now(), completed_at timestamptz
);
create index on provider_sync_logs (provider, started_at desc);

create function touch_updated_at() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;
do $$ declare t text; begin
  foreach t in array array['profiles','jobs','applications','user_preferences'] loop
    execute format('create trigger touch before update on %I for each row execute function touch_updated_at()', t);
  end loop;
end $$;

create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as
$$ begin insert into profiles (id, email) values (new.id, new.email); return new; end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

create function log_application_status() returns trigger language plpgsql security definer set search_path = public as
$$ begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into application_events (application_id, user_id, status) values (new.id, new.user_id, new.status);
  end if;
  return new;
end $$;
create trigger log_status after insert or update on applications
  for each row execute function log_application_status();

do $$ declare t text; begin
  foreach t in array array['profiles','jobs','job_sources','saved_jobs','applications','application_events',
    'hidden_jobs','user_preferences','filter_presets','notifications','provider_sync_logs'] loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon, authenticated', t);
    execute format('grant all on %I to service_role', t);
  end loop;
  foreach t in array array['saved_jobs','applications','hidden_jobs','user_preferences','filter_presets'] loop
    execute format('grant select, insert, update, delete on %I to authenticated', t);
    execute format('create policy own on %I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
  foreach t in array array['jobs','job_sources','provider_sync_logs'] loop
    execute format('grant select on %I to authenticated', t);
    execute format('create policy read on %I for select to authenticated using (true)', t);
  end loop;
end $$;

grant select, update (full_name) on profiles to authenticated;
create policy own_read on profiles for select to authenticated using (id = auth.uid());
create policy own_update on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
grant select on application_events to authenticated;
create policy own on application_events for select to authenticated using (user_id = auth.uid());
grant select, update (read_at) on notifications to authenticated;
create policy own_read on notifications for select to authenticated using (user_id = auth.uid());
create policy own_update on notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
