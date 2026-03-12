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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Calendar, Heart, MessageCircle, Send } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface Event {
  id: string;
  title: string;
  date: string;
  description: string;
  image_url: string | null;
  likes?: number;
  comments?: EventComment[];
  userHasLiked?: boolean;
  likedBy?: { display_name: string }[];
}

interface EventComment {
  id: string;
  comment: string;
  user_id: string;
  created_at: string;
  profiles: {
    display_name: string;
  };
}

export default function NewEvents() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [commentText, setCommentText] = useState("");
  const [commentingOnEvent, setCommentingOnEvent] = useState<string | null>(null);
  const [showLikesDialog, setShowLikesDialog] = useState(false);
  const [selectedEventForLikes, setSelectedEventForLikes] = useState<Event | null>(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    const { data: eventsData, error } = await supabase
      .from("events")
      .select("*")
      .order("date", { ascending: false });

    if (error) {
      console.error("Error fetching events:", error);
      return;
    }

    if (!eventsData) {
      setEvents([]);
      return;
    }

    // Fetch likes and comments for each event
    const eventsWithInteractions = await Promise.all(
      eventsData.map(async (event) => {
        // Get likes with user names
        const { data: likesData } = await supabase
          .from("event_likes")
          .select("user_id, profiles(display_name)")
          .eq("event_id", event.id);

        const likedBy = likesData?.map((like: any) => ({
          display_name: like.profiles?.display_name || "Member"
        })) || [];

        // Check if current user has liked
        let userHasLiked = false;
        if (user) {
          const { data: userLike } = await supabase
            .from("event_likes")
            .select("id")
            .eq("event_id", event.id)
            .eq("user_id", user.id)
            .single();
          userHasLiked = !!userLike;
        }

        // Get comments with resilient fetching
        let commentsData: any[] = [];
        
        // Try to fetch with profile join first
        const { data: joinedComments, error: joinError } = await supabase
          .from("event_comments")
          .select(`
            id,
            comment,
            created_at,
            user_id,
            profiles!inner (
              display_name
            )
          `)
          .eq("event_id", event.id)
          .order("created_at", { ascending: false });

        if (!joinError && joinedComments) {
          commentsData = joinedComments;
        } else {
          // Fallback: fetch comments without join and merge profiles separately
          const { data: plainComments } = await supabase
            .from("event_comments")
            .select("id, comment, created_at, user_id")
            .eq("event_id", event.id)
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
          ...event,
          likes: likedBy.length,
          comments: commentsData as any,
          userHasLiked,
          likedBy,
        };
      })
    );

    setEvents(eventsWithInteractions);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || !isAdmin) {
      toast.error("Only admins can create events");
      return;
    }

    setSubmitting(true);

    try {
      let imageUrl = null;

      // Upload image if provided
      if (imageFile) {
        // Validate file size (10MB)
        if (imageFile.size > 10 * 1024 * 1024) {
          toast.error("Image must be less than 10MB");
          setSubmitting(false);
          return;
        }

        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('event-images')
          .upload(fileName, imageFile);

        if (uploadError) {
          toast.error("Failed to upload image");
          console.error(uploadError);
          setSubmitting(false);
          return;
        }

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('event-images')
          .getPublicUrl(fileName);

        imageUrl = publicUrl;
      }

      // Create event
      const { error } = await supabase
        .from("events")
        .insert({
          title,
          date,
          description,
          image_url: imageUrl,
          created_by: user.id,
        });

      if (error) {
        toast.error("Failed to create event");
        console.error(error);
      } else {
        toast.success("Event created successfully!");
        setTitle("");
        setDate("");
        setDescription("");
        setImageFile(null);
        setShowAddDialog(false);
        fetchEvents();
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred");
    }

    setSubmitting(false);
  };

  const handleLike = async (eventId: string) => {
    if (!user) {
      toast.error("Please log in to like events");
      return;
    }

    const event = events.find((e) => e.id === eventId);
    if (!event) return;

    // Ensure user has a profile
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (!existingProfile) {
      // Create profile if it doesn't exist
      await supabase
        .from("profiles")
        .insert({
          user_id: user.id,
          display_name: user.email?.split('@')[0] || "User",
          email: user.email || "",
        });
    }

    if (event.userHasLiked) {
      // Unlike
      const { error } = await supabase
        .from("event_likes")
        .delete()
        .eq("event_id", eventId)
        .eq("user_id", user.id);

      if (!error) {
        fetchEvents();
      }
    } else {
      // Like
      const { error } = await supabase
        .from("event_likes")
        .insert({ event_id: eventId, user_id: user.id });

      if (!error) {
        toast.success("Liked!");
        fetchEvents();
      }
    }
  };

  const handleAddComment = async (eventId: string) => {
    if (!user) {
      toast.error("Please log in to comment");
      return;
    }

    if (!commentText.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }

    // Ensure user has a profile
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (!existingProfile) {
      // Create profile if it doesn't exist
      await supabase
        .from("profiles")
        .insert({
          user_id: user.id,
          display_name: user.email?.split('@')[0] || "User",
          email: user.email || "",
        });
    }

    const { error } = await supabase
      .from("event_comments")
      .insert({
        event_id: eventId,
        user_id: user.id,
        comment: commentText,
      });

    if (error) {
      toast.error("Failed to add comment");
      console.error(error);
    } else {
      toast.success("Comment added!");
      setCommentText("");
      setCommentingOnEvent(null);
      fetchEvents();
    }
  };

  return (
    <div className="min-h-screen py-16">
      <div className="container max-w-6xl">
        <div className="flex justify-between items-center mb-8 animate-slide-down">
          <h1 className="text-4xl font-bold">Events</h1>
          {isAdmin && (
            <Button onClick={() => setShowAddDialog(true)} className="animate-bounce-in">
              <Plus className="h-4 w-4 mr-2" />
              Create Event
            </Button>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {events.map((event, idx) => (
            <Card 
              key={event.id} 
              className="hover:shadow-lg transition-all duration-300 hover:scale-105 animate-fade-in"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              {event.image_url && (
                <img
                  src={event.image_url}
                  alt={event.title}
                  className="w-full h-48 object-cover rounded-t-lg transition-transform duration-500 hover:scale-110"
                />
              )}
              <CardHeader>
                <CardTitle className="animate-slide-up">{event.title}</CardTitle>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {new Date(event.date).toLocaleDateString()}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm animate-fade-in">{event.description}</p>
                
                <Separator className="animate-fade-in" />

                {/* Like and Comment Section */}
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLike(event.id)}
                      className={event.userHasLiked ? "text-red-500" : ""}
                    >
                      <Heart
                        className={`h-4 w-4 mr-1 ${event.userHasLiked ? "fill-current" : ""}`}
                      />
                      {event.likes || 0}
                    </Button>
                    {event.likedBy && event.likedBy.length > 0 && (
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => {
                          setSelectedEventForLikes(event);
                          setShowLikesDialog(true);
                        }}
                        className="p-0 h-auto text-xs"
                      >
                        View likes
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedEvent(event)}
                    >
                      <MessageCircle className="h-4 w-4 mr-1" />
                      {event.comments?.length || 0}
                    </Button>
                  </div>

                  {/* Quick comment input */}
                  {user && (
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add a comment..."
                        value={commentingOnEvent === event.id ? commentText : ""}
                        onChange={(e) => {
                          setCommentingOnEvent(event.id);
                          setCommentText(e.target.value);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleAddComment(event.id);
                          }
                        }}
                      />
                      <Button
                        size="sm"
                        onClick={() => handleAddComment(event.id)}
                        disabled={commentingOnEvent !== event.id || !commentText.trim()}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {/* Display recent comments */}
                  {event.comments && event.comments.length > 0 && (
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {event.comments.slice(0, 3).map((comment) => (
                        <div key={comment.id} className="text-sm bg-muted p-2 rounded">
                          <span className="font-medium">{comment.profiles.display_name}: </span>
                          <span className="text-muted-foreground">{comment.comment}</span>
                        </div>
                      ))}
                      {event.comments.length > 3 && (
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => setSelectedEvent(event)}
                          className="p-0 h-auto"
                        >
                          View all {event.comments.length} comments
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {events.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No events yet. Check back soon!
          </div>
        )}

        {/* Create Event Dialog */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Event</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Event Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Event Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="imageFile">Event Image (Max 10MB)</Label>
                <Input
                  id="imageFile"
                  type="file"
                  accept="image/jpeg,image/png,image/jpg,image/webp,image/gif"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
                {imageFile && (
                  <p className="text-sm text-muted-foreground animate-fade-in">
                    Selected: {imageFile.name} ({(imageFile.size / 1024 / 1024).toFixed(2)}MB)
                  </p>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Creating..." : "Create Event"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* All Comments Dialog */}
        {selectedEvent && (
          <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{selectedEvent.title} - Comments</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {selectedEvent.comments && selectedEvent.comments.length > 0 ? (
                  selectedEvent.comments.map((comment) => (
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

        {/* Likes Dialog */}
        {selectedEventForLikes && (
          <Dialog open={showLikesDialog} onOpenChange={setShowLikesDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Liked by</DialogTitle>
              </DialogHeader>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {selectedEventForLikes.likedBy && selectedEventForLikes.likedBy.length > 0 ? (
                  selectedEventForLikes.likedBy.map((person, idx) => (
                    <div key={idx} className="p-2 bg-muted rounded">
                      <span className="font-medium">{person.display_name}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground">No likes yet</p>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
