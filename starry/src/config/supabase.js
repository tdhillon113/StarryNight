import { createClient } from '@supabase/supabase-js'

// Replace these with your actual Supabase credentials
const supabaseUrl = 'https://wwdvfvddjixislyiigko.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind3ZHZmdmRkaml4aXNseWlpZ2tvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ0OTIwNDcsImV4cCI6MjA3MDA2ODA0N30.nnd4K6o9DJBusBiKyaFGQSdPIES3ZkcW8Rc02Y9NO3c'

export const supabase = createClient(supabaseUrl, supabaseKey)
