import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qvpgcojpasjqrtbdtgxf.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF2cGdjb2pwYXNqcXJ0YmR0Z3hmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkyMDM1OTgsImV4cCI6MjA4NDc3OTU5OH0.ACV9Tp2cOhmne6vjQZc3vkCx1avP7yibVJvHPT3pHU0'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)