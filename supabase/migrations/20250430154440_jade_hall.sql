/*
  # Initial Schema Setup

  1. New Tables
    - `admins`
      - `id` (uuid, primary key)
      - `email` (text, unique)
      - `created_at` (timestamp)
      - `is_super_admin` (boolean)
    - `settings`
      - `id` (uuid, primary key)
      - `key` (text, unique)
      - `value` (jsonb)
      - `updated_at` (timestamp)
    
  2. Security
    - Enable RLS on all tables
    - Add policies for admin access
*/

-- Create admins table
CREATE TABLE IF NOT EXISTS admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  is_super_admin boolean DEFAULT false
);

-- Create settings table
CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value jsonb NOT NULL,
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can read own data"
  ON admins
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Super admins can manage all settings"
  ON settings
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admins
      WHERE id = auth.uid()
      AND is_super_admin = true
    )
  );

-- Insert initial super admin
INSERT INTO admins (email, is_super_admin)
VALUES ('admin@webyasoft.com', true);

-- Insert default settings
INSERT INTO settings (key, value) VALUES
('site_settings', '{"site_name": "Webyasoft - Emlak Piyasa Yazılımı", "contact_email": "info@webyasoft.com"}'),
('homepage_settings', '{"featured_properties_count": 8, "show_statistics": true}'),
('notification_settings', '{"email_notifications": true, "sms_notifications": false}');