-- Create partners table
CREATE TABLE IF NOT EXISTS partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  city VARCHAR(255),
  company VARCHAR(255),
  tier VARCHAR(50) NOT NULL DEFAULT 'Starter',
  commission_rate DECIMAL(5, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE partners ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for partners
CREATE POLICY "Partners can view their own profile"
  ON partners
  FOR SELECT
  USING (auth.uid()::text = id::text OR email = auth.jwt() ->> 'email');

CREATE POLICY "Partners can update their own profile"
  ON partners
  FOR UPDATE
  USING (auth.uid()::text = id::text OR email = auth.jwt() ->> 'email');

-- Create index for email lookups
CREATE INDEX IF NOT EXISTS idx_partners_email ON partners(email);
