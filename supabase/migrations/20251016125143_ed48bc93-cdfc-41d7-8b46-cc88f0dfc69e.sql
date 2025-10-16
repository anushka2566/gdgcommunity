-- Allow authenticated users to create gallery posts (admins will approve)
DROP POLICY IF EXISTS "Only admins can create gallery posts" ON gallery_posts;

CREATE POLICY "Authenticated users can create gallery posts"
ON gallery_posts
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Add foreign keys if not exist for event_comments
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'event_comments_event_id_fkey'
  ) THEN
    ALTER TABLE event_comments 
    ADD CONSTRAINT event_comments_event_id_fkey 
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'event_comments_user_id_fkey'
  ) THEN
    ALTER TABLE event_comments 
    ADD CONSTRAINT event_comments_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES profiles(user_id) ON DELETE CASCADE;
  END IF;
END $$;

-- Add foreign keys if not exist for gallery_comments
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'gallery_comments_post_id_fkey'
  ) THEN
    ALTER TABLE gallery_comments 
    ADD CONSTRAINT gallery_comments_post_id_fkey 
    FOREIGN KEY (post_id) REFERENCES gallery_posts(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'gallery_comments_user_id_fkey'
  ) THEN
    ALTER TABLE gallery_comments 
    ADD CONSTRAINT gallery_comments_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES profiles(user_id) ON DELETE CASCADE;
  END IF;
END $$;