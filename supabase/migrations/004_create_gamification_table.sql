-- Create gamification table
CREATE TABLE IF NOT EXISTS gamification (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID NOT NULL UNIQUE REFERENCES partners(id) ON DELETE CASCADE,
  rank INTEGER,
  total_commission DECIMAL(10, 2) DEFAULT 0,
  client_count INTEGER DEFAULT 0,
  badges TEXT[] DEFAULT '{}',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE gamification ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for gamification (public leaderboard, but personal stats private)
CREATE POLICY "Everyone can view leaderboard"
  ON gamification
  FOR SELECT
  USING (true);

CREATE POLICY "Partners can update their own gamification"
  ON gamification
  FOR UPDATE
  USING (partner_id IN (
    SELECT id FROM partners WHERE email = auth.jwt() ->> 'email'
  ));

-- Create index
CREATE INDEX IF NOT EXISTS idx_gamification_rank ON gamification(rank);
