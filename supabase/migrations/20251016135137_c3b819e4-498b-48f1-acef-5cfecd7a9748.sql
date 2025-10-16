-- Backfill profiles for any existing users without profiles
INSERT INTO public.profiles (user_id, display_name, email)
SELECT 
  u.id, 
  COALESCE(u.raw_user_meta_data->>'display_name', u.email), 
  u.email
FROM auth.users u
LEFT JOIN public.profiles p ON p.user_id = u.id
WHERE p.user_id IS NULL;