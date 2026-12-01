-- Neon Managed Auth user IDs are strings, not UUIDs.
-- Drop dependent foreign keys before changing the referenced column types.

ALTER TABLE workspaces DROP CONSTRAINT IF EXISTS workspaces_owner_id_fkey;
ALTER TABLE workspace_members DROP CONSTRAINT IF EXISTS workspace_members_user_id_fkey;
ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_created_by_fkey;
ALTER TABLE conversations DROP CONSTRAINT IF EXISTS conversations_created_by_fkey;
ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_created_by_fkey;
ALTER TABLE memories DROP CONSTRAINT IF EXISTS memories_user_workspace_fk;
ALTER TABLE artifacts DROP CONSTRAINT IF EXISTS artifacts_created_by_fkey;
ALTER TABLE audit_logs DROP CONSTRAINT IF EXISTS audit_logs_actor_user_id_fkey;

ALTER TABLE users ALTER COLUMN id TYPE text USING id::text;
ALTER TABLE users ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
ALTER TABLE workspaces ALTER COLUMN owner_id TYPE text USING owner_id::text;
ALTER TABLE workspace_members ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE projects ALTER COLUMN created_by TYPE text USING created_by::text;
ALTER TABLE conversations ALTER COLUMN created_by TYPE text USING created_by::text;
ALTER TABLE tasks ALTER COLUMN created_by TYPE text USING created_by::text;
ALTER TABLE memories ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE artifacts ALTER COLUMN created_by TYPE text USING created_by::text;
ALTER TABLE audit_logs ALTER COLUMN actor_user_id TYPE text USING actor_user_id::text;

ALTER TABLE workspaces
  ADD CONSTRAINT workspaces_owner_id_fkey FOREIGN KEY (owner_id)
  REFERENCES users(id) ON DELETE RESTRICT;
ALTER TABLE workspace_members
  ADD CONSTRAINT workspace_members_user_id_fkey FOREIGN KEY (user_id)
  REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE projects
  ADD CONSTRAINT projects_created_by_fkey FOREIGN KEY (created_by)
  REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE conversations
  ADD CONSTRAINT conversations_created_by_fkey FOREIGN KEY (created_by)
  REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE tasks
  ADD CONSTRAINT tasks_created_by_fkey FOREIGN KEY (created_by)
  REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE memories
  ADD CONSTRAINT memories_user_workspace_fk FOREIGN KEY (workspace_id, user_id)
  REFERENCES workspace_members(workspace_id, user_id) ON DELETE CASCADE;
ALTER TABLE artifacts
  ADD CONSTRAINT artifacts_created_by_fkey FOREIGN KEY (created_by)
  REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE audit_logs
  ADD CONSTRAINT audit_logs_actor_user_id_fkey FOREIGN KEY (actor_user_id)
  REFERENCES users(id) ON DELETE SET NULL;
