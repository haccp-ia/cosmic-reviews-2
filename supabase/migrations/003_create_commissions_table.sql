-- Create commissions table
CREATE TABLE IF NOT EXISTS commissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  month DATE NOT NULL,
  type VARCHAR(50) NOT NULL DEFAULT 'standard',
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE commissions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for commissions
CREATE POLICY "Partners can view their own commissions"
  ON commissions
  FOR SELECT
  USING (partner_id IN (
    SELECT id FROM partners WHERE email = auth.jwt() ->> 'email'
  ));

CREATE POLICY "Partners can create commissions"
  ON commissions
  FOR INSERT
  WITH CHECK (partner_id IN (
    SELECT id FROM partners WHERE email = auth.jwt() ->> 'email'
  ));

CREATE POLICY "Partners can update their own commissions"
  ON commissions
  FOR UPDATE
  USING (partner_id IN (
    SELECT id FROM partners WHERE email = auth.jwt() ->> 'email'
  ));

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_commissions_partner_id ON commissions(partner_id);
CREATE INDEX IF NOT EXISTS idx_commissions_client_id ON commissions(client_id);
CREATE INDEX IF NOT EXISTS idx_commissions_month ON commissions(month);
CREATE INDEX IF NOT EXISTS idx_commissions_status ON commissions(status);
