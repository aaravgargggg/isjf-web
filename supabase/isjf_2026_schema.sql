-- ISJF 2026 backend schema for Supabase.
-- Run this in the Supabase SQL editor after creating the project.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('principal', 'coordinator', 'event_admin', 'main_admin');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE event_slug AS ENUM ('meraki','techvista','sciencia','legacy-quest','jhankaar-beats','sollertia');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE notification_record_type AS ENUM ('participant', 'escort');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE email_log_type AS ENUM ('custom', 'escort_request', 'school_code');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS schools (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             TEXT NOT NULL,
  branch           TEXT,
  full_address     TEXT NOT NULL,
  city             TEXT NOT NULL,
  principal_name   TEXT NOT NULL,
  principal_email  TEXT NOT NULL UNIQUE,
  school_code      TEXT UNIQUE,
  code_assigned_at TIMESTAMPTZ,
  registered_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role         user_role NOT NULL,
  school_id    UUID REFERENCES schools(id) ON DELETE CASCADE,
  event_slug   event_slug,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT profiles_role_scope CHECK (
    (role = 'principal' AND school_id IS NOT NULL AND event_slug IS NULL) OR
    (role = 'coordinator' AND school_id IS NOT NULL AND event_slug IS NOT NULL) OR
    (role = 'event_admin' AND school_id IS NULL AND event_slug IS NOT NULL) OR
    (role = 'main_admin' AND school_id IS NULL AND event_slug IS NULL)
  )
);

CREATE TABLE IF NOT EXISTS event_registrations (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id         UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  event_slug        event_slug NOT NULL,
  coordinator_name  TEXT NOT NULL,
  coordinator_phone TEXT NOT NULL,
  coordinator_email TEXT NOT NULL UNIQUE,
  registered_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (school_id, event_slug)
);

CREATE TABLE IF NOT EXISTS sub_event_entries (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id  UUID NOT NULL REFERENCES event_registrations(id) ON DELETE CASCADE,
  sub_event_key    TEXT NOT NULL,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (registration_id, sub_event_key)
);

CREATE TABLE IF NOT EXISTS participants (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id         UUID NOT NULL REFERENCES sub_event_entries(id) ON DELETE CASCADE,
  slot_index       INT NOT NULL,
  participant_name TEXT NOT NULL,
  class            TEXT NOT NULL,
  section          TEXT,
  last_edited_at   TIMESTAMPTZ DEFAULT NOW(),
  last_edited_by   UUID REFERENCES auth.users(id),
  UNIQUE (entry_id, slot_index)
);

CREATE TABLE IF NOT EXISTS teacher_escorts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id       UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  event_slug      event_slug NOT NULL,
  escort_name     TEXT,
  escort_phone    TEXT,
  escort_email    TEXT,
  form_unlocked   BOOLEAN DEFAULT FALSE,
  unlocked_at     TIMESTAMPTZ,
  filled_at       TIMESTAMPTZ,
  last_edited_at  TIMESTAMPTZ,
  last_edited_by  UUID REFERENCES auth.users(id),
  UNIQUE (school_id, event_slug)
);

CREATE TABLE IF NOT EXISTS edit_notifications (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id      UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  event_slug     event_slug NOT NULL,
  record_type    notification_record_type NOT NULL,
  record_id      UUID NOT NULL,
  field_changed  TEXT NOT NULL,
  old_value      TEXT,
  new_value      TEXT,
  edited_by      UUID REFERENCES auth.users(id),
  edited_at      TIMESTAMPTZ DEFAULT NOW(),
  seen_by_admin  BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS sub_event_config (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_slug        event_slug NOT NULL,
  sub_event_key     TEXT NOT NULL,
  sub_event_name    TEXT NOT NULL,
  display_order     INT NOT NULL DEFAULT 0,
  participant_slots JSONB NOT NULL,
  UNIQUE (event_slug, sub_event_key)
);

CREATE TABLE IF NOT EXISTS results (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_slug  event_slug NOT NULL,
  position    INT NOT NULL CHECK (position IN (1, 2, 3)),
  school_name TEXT NOT NULL,
  team_name   TEXT,
  posted_at   TIMESTAMPTZ DEFAULT NOW(),
  posted_by   UUID REFERENCES auth.users(id),
  UNIQUE (event_slug, position)
);

CREATE TABLE IF NOT EXISTS email_log (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sent_by         UUID NOT NULL REFERENCES auth.users(id),
  email_type      email_log_type NOT NULL,
  recipient_type  TEXT NOT NULL,
  event_slug      event_slug,
  subject         TEXT,
  body            TEXT,
  sent_at         TIMESTAMPTZ DEFAULT NOW(),
  recipient_count INT
);

CREATE INDEX IF NOT EXISTS idx_profiles_school ON profiles(school_id);
CREATE INDEX IF NOT EXISTS idx_profiles_event ON profiles(event_slug);
CREATE INDEX IF NOT EXISTS idx_event_registrations_school ON event_registrations(school_id);
CREATE INDEX IF NOT EXISTS idx_event_registrations_event ON event_registrations(event_slug);
CREATE INDEX IF NOT EXISTS idx_sub_event_entries_registration ON sub_event_entries(registration_id);
CREATE INDEX IF NOT EXISTS idx_participants_entry ON participants(entry_id);
CREATE INDEX IF NOT EXISTS idx_teacher_escorts_school_event ON teacher_escorts(school_id, event_slug);
CREATE INDEX IF NOT EXISTS idx_notifications_event_seen ON edit_notifications(event_slug, seen_by_admin, edited_at DESC);
CREATE INDEX IF NOT EXISTS idx_results_event ON results(event_slug);

ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE sub_event_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_escorts ENABLE ROW LEVEL SECURITY;
ALTER TABLE edit_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE sub_event_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_log ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON sub_event_config, results TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO authenticated, service_role;

CREATE POLICY "public_read_config" ON sub_event_config FOR SELECT USING (true);
CREATE POLICY "public_read_results" ON results FOR SELECT USING (true);

CREATE POLICY "profiles_read_self_or_admin" ON profiles
  FOR SELECT USING (
    id = auth.uid() OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('main_admin', 'event_admin')
    )
  );

CREATE POLICY "principal_own_school_read" ON schools
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND school_id = schools.id)
  );

CREATE POLICY "main_admin_full_schools" ON schools
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'main_admin')
  );

CREATE POLICY "event_admin_read_schools" ON schools
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN event_registrations er ON er.school_id = schools.id
      WHERE p.id = auth.uid()
        AND p.role = 'event_admin'
        AND p.event_slug = er.event_slug
    )
  );

CREATE POLICY "principal_read_own_registrations" ON event_registrations
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.school_id = event_registrations.school_id)
  );

CREATE POLICY "admin_read_registrations" ON event_registrations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND (p.role = 'main_admin' OR (p.role = 'event_admin' AND p.event_slug = event_registrations.event_slug))
    )
  );

CREATE POLICY "school_read_sub_event_entries" ON sub_event_entries
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN event_registrations er ON er.id = sub_event_entries.registration_id
      WHERE p.id = auth.uid()
        AND p.school_id = er.school_id
        AND (p.role = 'principal' OR (p.role = 'coordinator' AND p.event_slug = er.event_slug))
    )
  );

CREATE POLICY "admin_read_sub_event_entries" ON sub_event_entries
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN event_registrations er ON er.id = sub_event_entries.registration_id
      WHERE p.id = auth.uid()
        AND (p.role = 'main_admin' OR (p.role = 'event_admin' AND p.event_slug = er.event_slug))
    )
  );

CREATE POLICY "principal_own_school_participants" ON participants
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN sub_event_entries se ON se.id = participants.entry_id
      JOIN event_registrations er ON er.id = se.registration_id
      WHERE p.id = auth.uid()
        AND p.role = 'principal'
        AND p.school_id = er.school_id
    )
  );

CREATE POLICY "coordinator_own_event_participants" ON participants
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN sub_event_entries se ON se.id = participants.entry_id
      JOIN event_registrations er ON er.id = se.registration_id
      WHERE p.id = auth.uid()
        AND p.role = 'coordinator'
        AND p.school_id = er.school_id
        AND p.event_slug = er.event_slug
    )
  );

CREATE POLICY "main_admin_full_participants" ON participants
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'main_admin')
  );

CREATE POLICY "event_admin_scoped_participants" ON participants
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN sub_event_entries se ON se.id = participants.entry_id
      JOIN event_registrations er ON er.id = se.registration_id
      WHERE p.id = auth.uid()
        AND p.role = 'event_admin'
        AND p.event_slug = er.event_slug
    )
  );

CREATE POLICY "principal_own_school_escorts" ON teacher_escorts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'principal' AND school_id = teacher_escorts.school_id
    )
  );

CREATE POLICY "coordinator_own_event_escorts" ON teacher_escorts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
        AND role = 'coordinator'
        AND school_id = teacher_escorts.school_id
        AND event_slug = teacher_escorts.event_slug
    )
  );

CREATE POLICY "main_admin_full_escorts" ON teacher_escorts
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'main_admin')
  );

CREATE POLICY "event_admin_scoped_escorts" ON teacher_escorts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'event_admin' AND event_slug = teacher_escorts.event_slug
    )
  );

CREATE POLICY "main_admin_all_notifications" ON edit_notifications
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'main_admin')
  );

CREATE POLICY "event_admin_scoped_notifications" ON edit_notifications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'event_admin' AND event_slug = edit_notifications.event_slug
    )
  );

CREATE POLICY "admins_insert_email_log" ON email_log
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('main_admin', 'event_admin'))
  );

CREATE POLICY "admins_read_email_log" ON email_log
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
        AND (role = 'main_admin' OR (role = 'event_admin' AND event_slug = email_log.event_slug))
    )
  );

CREATE POLICY "admins_write_results" ON results
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
        AND (role = 'main_admin' OR (role = 'event_admin' AND event_slug = results.event_slug))
    )
  );

CREATE POLICY "admins_update_results" ON results
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
        AND (role = 'main_admin' OR (role = 'event_admin' AND event_slug = results.event_slug))
    )
  );

INSERT INTO sub_event_config (event_slug, sub_event_key, sub_event_name, display_order, participant_slots)
VALUES
  ('meraki', 'debate', 'Debate', 1,
   '[{"slot":1,"label":"Speaker 1","class_range":[9,10,11,12]},
     {"slot":2,"label":"Speaker 2","class_range":[9,10,11,12]}]'::jsonb
  ),
  ('meraki', 'kavita-vachana', 'Kavita Vachana', 2,
   '[{"slot":1,"label":"Participant","class_range":[6,7,8,9,10,11,12]}]'::jsonb
  )
ON CONFLICT (event_slug, sub_event_key) DO NOTHING;

GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT ON public.schools TO service_role;

-- Optional main admin seed:
-- 1. Create the user in Supabase Auth with MAIN_ADMIN_EMAIL.
-- 2. Then run:
-- INSERT INTO profiles (id, role)
-- SELECT id, 'main_admin'::user_role FROM auth.users WHERE email = 'admin@jaipuriafest.smrj.in'
-- ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role, school_id = NULL, event_slug = NULL;
