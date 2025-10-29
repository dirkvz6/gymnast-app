/*
  # Create Members Table

  1. New Tables
    - `members`
      - `id` (uuid, primary key) - Unique identifier for each member
      - `name` (text) - Member's first name
      - `surname` (text) - Member's last name
      - `age` (integer) - Member's age
      - `email` (text, unique) - Member's email address
      - `cell_number` (text) - Member's cell/phone number
      - `school` (text) - School the member attends
      - `notes` (text) - Notes for competitions, testings, and other events
      - `created_at` (timestamptz) - Timestamp when member was added
      - `updated_at` (timestamptz) - Timestamp when member was last updated

  2. Security
    - Enable RLS on `members` table
    - Add policy for authenticated users to read all members
    - Add policy for authenticated users to insert new members
    - Add policy for authenticated users to update member records
    - Add policy for authenticated users to delete members

  3. Important Notes
    - Email field is unique to prevent duplicate member entries
    - Notes field allows tracking of competitions, testings, and other events
    - Timestamps automatically track when records are created and modified
*/

CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  surname text NOT NULL,
  age integer NOT NULL,
  email text UNIQUE NOT NULL,
  cell_number text NOT NULL,
  school text NOT NULL,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view all members
CREATE POLICY "Authenticated users can view all members"
  ON members
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Authenticated users can insert new members
CREATE POLICY "Authenticated users can insert members"
  ON members
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Authenticated users can update member records
CREATE POLICY "Authenticated users can update members"
  ON members
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy: Authenticated users can delete members
CREATE POLICY "Authenticated users can delete members"
  ON members
  FOR DELETE
  TO authenticated
  USING (true);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS members_email_idx ON members(email);

-- Create index on surname for faster sorting/searching
CREATE INDEX IF NOT EXISTS members_surname_idx ON members(surname);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at on record changes
DROP TRIGGER IF EXISTS update_members_updated_at ON members;
CREATE TRIGGER update_members_updated_at
  BEFORE UPDATE ON members
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();