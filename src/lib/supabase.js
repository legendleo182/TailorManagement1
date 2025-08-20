import { createClient } from '@supabase/supabase-js'
import { createMockSupabase } from './mockData'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Check if we have valid Supabase credentials
const hasValidCredentials = supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== 'your_supabase_project_url' && 
  supabaseAnonKey !== 'your_supabase_anon_key' &&
  supabaseUrl.includes('supabase.co')

// Use real Supabase client if credentials are available, otherwise use mock
export const supabase = hasValidCredentials 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createMockSupabase()

// Database table names
export const TABLES = {
  SHOPS: 'shops',
  CUSTOMERS: 'customers', 
  BILLS: 'bills'
}

// Storage bucket name
export const STORAGE_BUCKET = 'bill-images'

// Flag to indicate if we're using mock data
export const IS_MOCK_MODE = !hasValidCredentials

// Display a notice about mock mode
if (IS_MOCK_MODE) {
  console.log('🔧 Running in MOCK MODE - Using sample data for demonstration')
  console.log('📝 To use real data, configure your Supabase credentials in .env.local')
}

