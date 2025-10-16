-- Update gallery_posts policy to only allow admins to insert
DROP POLICY IF EXISTS "Authenticated users can create posts" ON public.gallery_posts;

CREATE POLICY "Only admins can create gallery posts"
ON public.gallery_posts FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));