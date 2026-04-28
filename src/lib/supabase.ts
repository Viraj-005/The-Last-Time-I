import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

// ─────────────────────────────────────────────────────────
// SUPABASE CONFIGURATION
// Credentials are pulled from EXPO_PUBLIC environment 
// variables for security.
// ─────────────────────────────────────────────────────────

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials are missing. Ensure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY are set in your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
