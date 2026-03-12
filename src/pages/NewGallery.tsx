import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const db = supabase as any;
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Heart, MessageCircle, User, Send } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface GalleryPost {
  id: string;
  image_url: string;
  caption: string;
  user_id: string;
  created_at: string;
  profiles: {
    display_name: string;
  };
  likes?: number;
  comments?: GalleryComment[];
  userHasLiked?: boolean;
}

interface GalleryComment {
  id: string;
  comment: string;
  user_id: string;
  created_at: string;
  profiles: {
    display_name: string;
  };
}

export default function NewGallery() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<GalleryPost[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedPost, setSelectedPost] = useState<GalleryPost | null>(null);
  const [commentText, setCommentText] = useState("");
  const [commentingOnPost, setCommentingOnPost] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
      toast.error("Please log in to view the gallery");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchPosts();
    }
  }, [user]);

  const fetchPosts = async () => {
    const { data, error } = await supabase
      .from("gallery_posts")
      .select(`
        *,
        profiles!gallery_posts_user_id_fkey (
          display_name
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching posts:", error);
      return;
    }

    if (!data) {
      setPosts([]);
      return;
    }

    // Fetch likes and comments for each post
    const postsWithInteractions = await Promise.all(
      data.map(async (post) => {
        // Get likes count
        const { count: likesCount } = await supabase
          .from("gallery_likes")
          .select("*", { count: "exact", head: true })
          .eq("post_id", post.id);

        // Check if current user has liked
        let userHasLiked = false;
        if (user) {
          const { data: userLike } = await supabase
            .from("gallery_likes")
            .select("id")
            .eq("post_id", post.id)
            .eq("user_id", user.id)
            .single();
          userHasLiked = !!userLike;
        }

        // Get comments with resilient fetching
        let commentsData: any[] = [];
        
        // Try to fetch with profile join first
        const { data: joinedComments, error: joinError } = await supabase
          .from("gallery_comments")
          .select(`
            id,
            comment,
            created_at,
            user_id,
            profiles!inner (
              display_name
            )
          `)
          .eq("post_id", post.id)
          .order("created_at", { ascending: false });

        if (!joinError && joinedComments) {
          commentsData = joinedComments;
        } else {
          // Fallback: fetch comments without join and merge profiles separately
          const { data: plainComments } = await supabase
            .from("gallery_comments")
            .select("id, comment, created_at, user_id")
            .eq("post_id", post.id)
            .order("created_at", { ascending: false });

          if (plainComments && plainComments.length > 0) {
            const userIds = [...new Set(plainComments.map((c) => c.user_id))];
            const { data: profiles } = await supabase
              .from("profiles")
              .select("user_id, display_name")
              .in("user_id", userIds);

            const profileMap = new Map(
              profiles?.map((p) => [p.user_id, p.display_name]) || []
            );

            commentsData = plainComments.map((c) => ({
              ...c,
              profiles: {
                display_name: profileMap.get(c.user_id) || "Member",
              },
            }));
          }
        }

        return {
          ...post,
          likes: likesCount || 0,
          comments: commentsData as any,
          userHasLiked,
        };
      })
    );

    setPosts(postsWithInteractions);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error("Please log in to add posts");
      return;
    }

    if (!imageFile) {
      toast.error("Please select an image");
      return;
    }

    // Validate file size (10MB)
    if (imageFile.size > 10 * 1024 * 1024) {
      toast.error("Image must be less than 10MB");
      return;
    }

    setSubmitting(true);

    try {
      // Upload image to storage
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('gallery-images')
        .upload(fileName, imageFile);

      if (uploadError) {
        toast.error("Failed to upload image");
        console.error(uploadError);
        setSubmitting(false);
        return;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('gallery-images')
        .getPublicUrl(fileName);

      // Insert post
      const { error } = await supabase
        .from("gallery_posts")
        .insert({
          user_id: user.id,
          image_url: publicUrl,
          caption: caption,
        });

      if (error) {
        toast.error("Failed to add post");
        console.error(error);
      } else {
        toast.success("Post added successfully!");
        setImageFile(null);
        setCaption("");
        setShowAddDialog(false);
        fetchPosts();
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred");
    }

    setSubmitting(false);
  };

  const handleLike = async (postId: string) => {
    if (!user) {
      toast.error("Please log in to like posts");
      return;
    }

    const post = posts.find((p) => p.id === postId);
    if (!post) return;

    if (post.userHasLiked) {
      // Unlike
      const { error } = await supabase
        .from("gallery_likes")
        .delete()
        .eq("post_id", postId)
        .eq("user_id", user.id);

      if (!error) {
        fetchPosts();
      }
    } else {
      // Like
      const { error } = await supabase
        .from("gallery_likes")
        .insert({ post_id: postId, user_id: user.id });

      if (!error) {
        toast.success("Liked!");
        fetchPosts();
      }
    }
  };

  const handleAddComment = async (postId: string) => {
    if (!user) {
      toast.error("Please log in to comment");
      return;
    }

    if (!commentText.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }

    const { error } = await supabase
      .from("gallery_comments")
      .insert({
        post_id: postId,
        user_id: user.id,
        comment: commentText,
      });

    if (error) {
      toast.error("Failed to add comment");
      console.error(error);
    } else {
      toast.success("Comment added!");
      setCommentText("");
      setCommentingOnPost(null);
      fetchPosts();
    }
  };

  if (loading) {
    return null;
  }

  return (
    <div className="min-h-screen py-16">
      <div className="container max-w-6xl">
        <div className="flex justify-between items-center mb-8 animate-slide-down">
          <h1 className="text-4xl font-bold">Gallery</h1>
          {user && (
            <Button onClick={() => setShowAddDialog(true)} className="animate-bounce-in">
              <Plus className="h-4 w-4 mr-2" />
              Add Post
            </Button>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {posts.map((post, idx) => (
            <Card 
              key={post.id} 
              className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-105 animate-fade-in"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <img
                src={post.image_url}
                alt={post.caption || "Gallery image"}
                className="w-full h-64 object-cover transition-transform duration-500 hover:scale-110"
              />
              <CardContent className="p-4 space-y-3">
                {post.caption && <p className="text-sm animate-slide-up">{post.caption}</p>}
                
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="h-4 w-4" />
                  {post.profiles?.display_name ?? "Member"}
                </div>

                <Separator />

                {/* Like and Comment Section */}
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLike(post.id)}
                      className={post.userHasLiked ? "text-red-500" : ""}
                    >
                      <Heart
                        className={`h-4 w-4 mr-1 ${post.userHasLiked ? "fill-current" : ""}`}
                      />
                      {post.likes || 0}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedPost(post)}
                    >
                      <MessageCircle className="h-4 w-4 mr-1" />
                      {post.comments?.length || 0}
                    </Button>
                  </div>

                  {/* Quick comment input */}
                  {user && (
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add a comment..."
                        value={commentingOnPost === post.id ? commentText : ""}
                        onChange={(e) => {
                          setCommentingOnPost(post.id);
                          setCommentText(e.target.value);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleAddComment(post.id);
                          }
                        }}
                      />
                      <Button
                        size="sm"
                        onClick={() => handleAddComment(post.id)}
                        disabled={commentingOnPost !== post.id || !commentText.trim()}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {/* Display recent comments */}
                  {post.comments && post.comments.length > 0 && (
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {post.comments.slice(0, 2).map((comment) => (
                        <div key={comment.id} className="text-sm bg-muted p-2 rounded">
                          <span className="font-medium">{comment.profiles.display_name}: </span>
                          <span className="text-muted-foreground">{comment.comment}</span>
                        </div>
                      ))}
                      {post.comments.length > 2 && (
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => setSelectedPost(post)}
                          className="p-0 h-auto"
                        >
                          View all {post.comments.length} comments
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {posts.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No posts yet. Be the first to add one!
          </div>
        )}

        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Post</DialogTitle>
              <DialogDescription>Upload an image and optionally add a caption.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="imageFile">Upload Image (Max 10MB)</Label>
                <Input
                  id="imageFile"
                  type="file"
                  accept="image/jpeg,image/png,image/jpg,image/webp,image/gif"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  required
                />
                {imageFile && (
                  <p className="text-sm text-muted-foreground">
                    Selected: {imageFile.name} ({(imageFile.size / 1024 / 1024).toFixed(2)}MB)
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="caption">Caption (optional)</Label>
                <Textarea
                  id="caption"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  rows={3}
                />
              </div>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Post"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* All Comments Dialog */}
        {selectedPost && (
          <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Comments</DialogTitle>
                <DialogDescription>All comments on this post.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {selectedPost.comments && selectedPost.comments.length > 0 ? (
                  selectedPost.comments.map((comment) => (
                    <div key={comment.id} className="bg-muted p-3 rounded-lg">
                      <div className="flex justify-between items-start">
                        <span className="font-medium">{comment.profiles.display_name}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(comment.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm mt-1">{comment.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground">No comments yet</p>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
