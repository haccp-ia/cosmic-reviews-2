-- Create clients table
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  plan VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  activation_date TIMESTAMP WITH TIME ZONE,
  contract_end TIMESTAMP WITH TIME ZONE,
  city VARCHAR(255),
  commission_monthly DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for clients
CREATE POLICY "Partners can view their own clients"
  ON clients
  FOR SELECT
  USING (partner_id IN (
    SELECT id FROM partners WHERE email = auth.jwt() ->> 'email'
  ));

CREATE POLICY "Partners can create clients"
  ON clients
  FOR INSERT
  WITH CHECK (partner_id IN (
    SELECT id FROM partners WHERE email = auth.jwt() ->> 'email'
  ));

CREATE POLICY "Partners can update their own clients"
  ON clients
  FOR UPDATE
  USING (partner_id IN (
    SELECT id FROM partners WHERE email = auth.jwt() ->> 'email'
  ));

CREATE POLICY "Partners can delete their own clients"
  ON clients
  FOR DELETE
  USING (partner_id IN (
    SELECT id FROM partners WHERE email = auth.jwt() ->> 'email'
  ));

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_clients_partner_id ON clients(partner_id);
CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email);
CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status);
