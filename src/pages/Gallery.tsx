import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Heart, MessageCircle, X } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { toast } from "sonner";

export default function Gallery() {
  const { gallery, likeGalleryItem, addComment } = useData();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [userName, setUserName] = useState("");

  const handleLike = (id: string) => {
    likeGalleryItem(id);
    toast.success("Liked! ❤");
  };

  const handleComment = (id: string) => {
    if (commentText.trim() && userName.trim()) {
      addComment(id, { user: userName, text: commentText });
      setCommentText("");
      toast.success("Comment added! 💬");
    }
  };

  const selectedItem = gallery.find((item) => item.id === selectedId);

  const fadeIn = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
  };

  return (
    <div className="min-h-screen py-16">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Gallery</h1>
            <p className="text-muted-foreground mt-2">Moments captured from our vibrant community</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {gallery.map((item, idx) => (
              <motion.div
                key={item.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
              >
                <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group cursor-pointer">
                  <div
                    className="aspect-square overflow-hidden"
                    onClick={() => {
                      setSelectedImage(item.imageURL);
                      setSelectedId(item.id);
                    }}
                  >
                    <img
                      src={item.imageURL}
                      alt={`Photo by ${item.uploaderName}`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">by {item.uploaderName}</span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLike(item.id);
                          }}
                          className="flex items-center gap-1 text-sm hover:text-red-500 transition-colors"
                        >
                          <Heart className="h-4 w-4" />
                          {item.likes}
                        </button>
                        <button className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MessageCircle className="h-4 w-4" />
                          {item.comments.length}
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImage && selectedItem && (
          <Dialog open={!!selectedImage} onOpenChange={() => { setSelectedImage(null); setSelectedId(null); }}>
            <DialogContent className="max-w-4xl p-0 overflow-hidden">
              <div className="relative">
                <img
                  src={selectedImage}
                  alt="Gallery item"
                  className="w-full max-h-[70vh] object-contain bg-black"
                />
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">by {selectedItem.uploaderName}</span>
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLike(selectedItem.id)}
                      className="gap-2"
                    >
                      <Heart className="h-4 w-4" />
                      {selectedItem.likes}
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <MessageCircle className="h-4 w-4" />
                    Comments ({selectedItem.comments.length})
                  </h3>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {selectedItem.comments.map((comment, idx) => (
                      <div key={idx} className="text-sm bg-muted p-3 rounded-lg">
                        <span className="font-medium">{comment.user}: </span>
                        <span className="text-muted-foreground">{comment.text}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Your name"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="max-w-[120px]"
                    />
                    <Input
                      placeholder="Add a comment..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleComment(selectedItem.id)}
                    />
                    <Button onClick={() => handleComment(selectedItem.id)} variant="hero">
                      Post
                    </Button>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
}
