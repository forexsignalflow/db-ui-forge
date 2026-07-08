import * as Supabase from '@supabase/supabase-js'

const supabaseUrl = 'https://bvnfhxcrzpvszqdtktpo.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ2bmZoeGNyenB2c3pxZHRrdHBvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5NTg2MDQsImV4cCI6MjA5NjUzNDYwNH0.Lj9PtIOtLdq6THqiaaLdV3pzBjcXVtA31otQ8whH1e4';

export const supabase = Supabase.createClient(supabaseUrl, supabaseAnonKey)
