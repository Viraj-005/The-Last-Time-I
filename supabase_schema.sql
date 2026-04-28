-- ─────────────────────────────────────────────────────────
-- THE LAST TIME I — DATABASE SCHEMA
-- Copy and paste this into the SQL Editor in Supabase
-- ─────────────────────────────────────────────────────────

-- 1. Create CARDS table
CREATE TABLE IF NOT EXISTS public.cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT DEFAULT '📝',
  category TEXT DEFAULT 'general',
  mean_interval INTEGER,
  status TEXT DEFAULT 'green',
  is_archived BOOLEAN DEFAULT false
);

-- 2. Create LOGS table (each card can have many logs)
CREATE TABLE IF NOT EXISTS public.logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  card_id UUID REFERENCES public.cards(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ DEFAULT now(),
  note TEXT,
  location TEXT,
  photo_url TEXT
);

-- 3. ENABLE Row Level Security (RLS)
-- This ensures users can only see their OWN data
ALTER TABLE public.cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logs ENABLE ROW LEVEL SECURITY;

-- 4. Create Policies for CARDS
CREATE POLICY "Users can create their own cards" 
ON public.cards FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own cards" 
ON public.cards FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own cards" 
ON public.cards FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own cards" 
ON public.cards FOR DELETE 
USING (auth.uid() = user_id);

-- 5. Create Policies for LOGS (linked via the card)
CREATE POLICY "Users can view logs for their own cards" 
ON public.logs FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.cards 
    WHERE cards.id = logs.card_id AND cards.user_id = auth.uid()
  )
);

CREATE POLICY "Users can insert logs for their own cards" 
ON public.logs FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.cards 
    WHERE cards.id = logs.card_id AND cards.user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete logs for their own cards" 
ON public.logs FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM public.cards 
    WHERE cards.id = logs.card_id AND cards.user_id = auth.uid()
  )
);
