-- Create signals table
CREATE TABLE IF NOT EXISTS public.signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Buy', 'Sell', 'Hold')),
  entry NUMERIC NOT NULL,
  tp_sl TEXT NOT NULL,
  class TEXT NOT NULL,
  is_vip BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.signals ENABLE ROW LEVEL SECURITY;

-- RLS Policies for signals
CREATE POLICY "Allow public read access to signals"
  ON public.signals FOR SELECT TO anon
  USING (true);

CREATE POLICY "Allow public write access to signals"
  ON public.signals FOR ALL TO anon
  USING (true) WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_signals_symbol ON public.signals(symbol);
CREATE INDEX IF NOT EXISTS idx_signals_created_at ON public.signals(created_at DESC);
