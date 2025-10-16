-- Create gallery_likes table
CREATE TABLE IF NOT EXISTS public.gallery_likes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID NOT NULL REFERENCES public.gallery_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(post_id, user_id)
);

-- Enable RLS
ALTER TABLE public.gallery_likes ENABLE ROW LEVEL SECURITY;

-- Create policies for gallery_likes
CREATE POLICY "Anyone can view gallery likes"
ON public.gallery_likes FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can like posts"
ON public.gallery_likes FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike posts"
ON public.gallery_likes FOR DELETE
USING (auth.uid() = user_id);

-- Create gallery_comments table
CREATE TABLE IF NOT EXISTS public.gallery_comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID NOT NULL REFERENCES public.gallery_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.gallery_comments ENABLE ROW LEVEL SECURITY;

-- Create policies for gallery_comments
CREATE POLICY "Anyone can view gallery comments"
ON public.gallery_comments FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can add comments"
ON public.gallery_comments FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments"
ON public.gallery_comments FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own comments"
ON public.gallery_comments FOR UPDATE
USING (auth.uid() = user_id);

-- Add trigger for updated_at on gallery_comments
CREATE TRIGGER update_gallery_comments_updated_at
BEFORE UPDATE ON public.gallery_comments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Fix gallery_posts foreign key to profiles
-- First check if foreign key exists and drop it if needed
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'gallery_posts_user_id_fkey'
    ) THEN
        ALTER TABLE public.gallery_posts DROP CONSTRAINT gallery_posts_user_id_fkey;
    END IF;
END $$;

-- Add proper foreign key to profiles table
ALTER TABLE public.gallery_posts
ADD CONSTRAINT gallery_posts_user_id_fkey 
FOREIGN KEY (user_id) 
REFERENCES public.profiles(user_id) 
ON DELETE CASCADE;