import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowBigUp, MessageSquare, Plus } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { toast } from "sonner";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

export default function Discussions() {
  const { discussions, addDiscussion, upvoteDiscussion, addReply } = useData();
  const [open, setOpen] = useState(false);
  const [sortBy, setSortBy] = useState<"top" | "new">("top");
  const [replyText, setReplyText] = useState("");
  const [replyUser, setReplyUser] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    author: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addDiscussion({ ...formData, upvotes: 0, replies: [] });
    setOpen(false);
    setFormData({ title: "", content: "", author: "" });
    toast.success("Discussion posted successfully! 🎉");
  };

  const handleReply = (id: string) => {
    if (replyText.trim() && replyUser.trim()) {
      addReply(id, { user: replyUser, replyText });
      setReplyText("");
      toast.success("Reply added! 💬");
    }
  };

  const sortedDiscussions = [...discussions].sort((a, b) => {
    if (sortBy === "top") return b.upvotes - a.upvotes;
    return b.timestamp.getTime() - a.timestamp.getTime();
  });

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen py-16">
      <div className="container max-w-4xl">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">Discussions</h1>
              <p className="text-muted-foreground mt-2">Share ideas, ask questions, and collaborate</p>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button variant="hero">
                  <Plus className="mr-2 h-4 w-4" />
                  New Post
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Create New Discussion</DialogTitle>
                  <DialogDescription>Start a conversation with the community</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="author">Your Name</Label>
                    <Input
                      id="author"
                      value={formData.author}
                      onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="content">Content</Label>
                    <Textarea
                      id="content"
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      rows={5}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" variant="hero">Post Discussion</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="flex gap-2">
            <Button
              variant={sortBy === "top" ? "default" : "outline"}
              size="sm"
              onClick={() => setSortBy("top")}
            >
              Top
            </Button>
            <Button
              variant={sortBy === "new" ? "default" : "outline"}
              size="sm"
              onClick={() => setSortBy("new")}
            >
              New
            </Button>
          </div>

          <div className="space-y-4">
            {sortedDiscussions.map((discussion, idx) => (
              <motion.div
                key={discussion.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <Card className="hover:shadow-md transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className="flex flex-col items-center gap-1">
                        <button
                          onClick={() => {
                            upvoteDiscussion(discussion.id);
                            toast.success("Upvoted! 👍");
                          }}
                          className="hover:text-primary transition-colors"
                        >
                          <ArrowBigUp className="h-6 w-6" />
                        </button>
                        <span className="text-sm font-semibold">{discussion.upvotes}</span>
                      </div>
                      <div className="flex-1 space-y-2">
                        <CardTitle className="text-lg hover:text-primary transition-colors cursor-pointer">
                          {discussion.title}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">{discussion.content}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span>Posted by {discussion.author}</span>
                          <span>•</span>
                          <span>{discussion.timestamp.toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{discussion.replies.length} replies</span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <Collapsible open={expandedId === discussion.id} onOpenChange={(open) => setExpandedId(open ? discussion.id : null)}>
                    <CollapsibleTrigger asChild>
                      <Button variant="ghost" size="sm" className="w-full justify-start">
                        <MessageSquare className="mr-2 h-4 w-4" />
                        {expandedId === discussion.id ? "Hide" : "Show"} Replies ({discussion.replies.length})
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="space-y-4 pt-4">
                        <div className="space-y-3">
                          {discussion.replies.map((reply, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.1 }}
                              className="bg-muted p-4 rounded-lg border-l-2 border-primary/50"
                            >
                              <div className="text-sm">
                                <span className="font-semibold">{reply.user}</span>
                                <span className="text-muted-foreground text-xs ml-2">
                                  {reply.timestamp.toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-sm mt-2">{reply.replyText}</p>
                            </motion.div>
                          ))}
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Input
                            placeholder="Your name"
                            value={replyUser}
                            onChange={(e) => setReplyUser(e.target.value)}
                            className="max-w-[120px]"
                          />
                          <Input
                            placeholder="Write a reply..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleReply(discussion.id)}
                          />
                          <Button onClick={() => handleReply(discussion.id)} variant="hero">
                            Reply
                          </Button>
                        </div>
                      </CardContent>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
