import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jjcvywcafjwattalyzah.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpqY3Z5d2NhZmp3YXR0YWx5emFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI2MDk0NjIsImV4cCI6MjA3ODE4NTQ2Mn0.oOTMYb1hqhAFOvtrR-5Tj0tcBRStUkOyiFOg9-rnrRs';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);