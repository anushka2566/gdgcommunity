import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const db = supabase as any;
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Trash2, Check, X, Calendar } from "lucide-react";

interface GalleryPost {
  id: string;
  image_url: string;
  caption: string;
  approved: boolean;
  user_id: string;
  created_at: string;
  profiles: {
    display_name: string;
  };
}

interface Event {
  id: string;
  title: string;
  date: string;
  description: string;
  image_url: string | null;
  created_at: string;
}

export default function Admin() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<GalleryPost[]>([]);
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      navigate("/auth");
      toast.error("Access denied. Admin privileges required.");
    }
  }, [user, isAdmin, loading, navigate]);

  useEffect(() => {
    if (isAdmin) {
      fetchPosts();
      fetchEvents();
    }
  }, [isAdmin]);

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
      toast.error("Failed to fetch posts");
      return;
    }

    setPosts(data as any || []);
  };

  const fetchEvents = async () => {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("date", { ascending: false });

    if (error) {
      toast.error("Failed to fetch events");
      return;
    }

    setEvents(data || []);
  };

  const approvePost = async (id: string) => {
    const { error } = await supabase
      .from("gallery_posts")
      .update({ approved: true })
      .eq("id", id);

    if (error) {
      toast.error("Failed to approve post");
      return;
    }

    toast.success("Post approved!");
    fetchPosts();
  };

  const deletePost = async (id: string) => {
    const { error } = await supabase
      .from("gallery_posts")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error("Failed to delete post");
      return;
    }

    toast.success("Post deleted!");
    fetchPosts();
  };

  const deleteEvent = async (id: string) => {
    const { error } = await supabase
      .from("events")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error("Failed to delete event");
      return;
    }

    toast.success("Event deleted!");
    fetchEvents();
  };

  if (loading || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen py-16">
      <div className="container max-w-6xl">
        <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

        {/* Gallery Posts Management */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Gallery Posts ({posts.filter(p => !p.approved).length} pending)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {posts.map((post) => (
                <div key={post.id} className="border rounded-lg p-4 space-y-3">
                  <img
                    src={post.image_url}
                    alt={post.caption || "Gallery post"}
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  <p className="text-sm">{post.caption}</p>
                  <p className="text-xs text-muted-foreground">
                    By: {post.profiles.display_name}
                  </p>
                  <div className="flex gap-2">
                    {!post.approved && (
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => approvePost(post.id)}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                    )}
                    {post.approved && (
                      <span className="text-sm text-green-600 flex items-center">
                        <Check className="h-4 w-4 mr-1" />
                        Approved
                      </span>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deletePost(post.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Events Management */}
        <Card>
          <CardHeader>
            <CardTitle>Events ({events.length} total)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {events.map((event) => (
                <div key={event.id} className="border rounded-lg p-4 flex gap-4">
                  {event.image_url && (
                    <img
                      src={event.image_url}
                      alt={event.title}
                      className="w-32 h-32 object-cover rounded-lg"
                    />
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{event.title}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(event.date).toLocaleDateString()}
                    </p>
                    <p className="text-sm mt-2">{event.description}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteEvent(event.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
