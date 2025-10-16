-- Ensure profiles.user_id has a unique index (required for foreign keys)
CREATE UNIQUE INDEX IF NOT EXISTS profiles_user_id_unique ON public.profiles(user_id);

-- Add foreign keys for event_comments
DO $$ 
BEGIN
  -- Add foreign key to profiles
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'event_comments_user_id_fkey_profiles'
  ) THEN
    ALTER TABLE public.event_comments 
    ADD CONSTRAINT event_comments_user_id_fkey_profiles 
    FOREIGN KEY (user_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;
  END IF;

  -- Add foreign key to events
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'event_comments_event_id_fkey_events'
  ) THEN
    ALTER TABLE public.event_comments 
    ADD CONSTRAINT event_comments_event_id_fkey_events 
    FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Add foreign keys for gallery_comments
DO $$ 
BEGIN
  -- Add foreign key to profiles
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'gallery_comments_user_id_fkey_profiles'
  ) THEN
    ALTER TABLE public.gallery_comments 
    ADD CONSTRAINT gallery_comments_user_id_fkey_profiles 
    FOREIGN KEY (user_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;
  END IF;

  -- Add foreign key to gallery_posts
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'gallery_comments_post_id_fkey_posts'
  ) THEN
    ALTER TABLE public.gallery_comments 
    ADD CONSTRAINT gallery_comments_post_id_fkey_posts 
    FOREIGN KEY (post_id) REFERENCES public.gallery_posts(id) ON DELETE CASCADE;
  END IF;
END $$;