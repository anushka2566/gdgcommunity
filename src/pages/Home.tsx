import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, MessageSquare, Image as ImageIcon, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useData } from "@/contexts/DataContext";

export default function Home() {
  const { events, discussions, gallery } = useData();

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-secondary/50 to-background animate-glow" />
        <div className="container relative">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center space-y-6"
          >
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight animate-bounce-in">
              GDG Community
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground font-light animate-slide-up">
              Where Ideas Meet Innovation
            </p>
            <p className="text-lg text-muted-foreground animate-fade-in">
              Let's Build Something Extraordinary Together 💻✨
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 animate-slide-down">
              <Button asChild variant="hero" size="lg" className="hover:scale-105 transition-transform duration-300">
                <a href="https://forms.gle/ZMtWjS4ky5Y6BWmEA" target="_blank" rel="noopener noreferrer">
                  Register Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="hover:scale-105 transition-transform duration-300">
                <Link to="/discussions">Join Discussion</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Upcoming Events</h2>
                <p className="text-muted-foreground mt-2">Don't miss out on our exciting community events</p>
              </div>
              <Button asChild variant="ghost">
                <Link to="/events">
                  View All <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {events.slice(0, 2).map((event, idx) => (
                <motion.div
                  key={event.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeIn}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-105 group animate-scale-in">
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={event.imageURL}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <CardHeader>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2 animate-fade-in">
                        <Calendar className="h-4 w-4" />
                        {new Date(event.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </div>
                      <CardTitle className="group-hover:text-primary transition-colors animate-slide-up">{event.title}</CardTitle>
                      <CardDescription className="animate-fade-in">{event.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Top Discussions */}
      <section className="py-16">
        <div className="container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Top Discussions</h2>
                <p className="text-muted-foreground mt-2">Join the conversation with fellow innovators</p>
              </div>
              <Button asChild variant="ghost">
                <Link to="/discussions">
                  View All <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid gap-4">
              {discussions.slice(0, 3).map((discussion, idx) => (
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
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <CardTitle className="text-lg hover:text-primary transition-colors cursor-pointer">
                            {discussion.title}
                          </CardTitle>
                          <CardDescription className="mt-2">{discussion.content}</CardDescription>
                          <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                            <span>by {discussion.author}</span>
                            <span>•</span>
                            <span>{discussion.upvotes} upvotes</span>
                            <span>•</span>
                            <span>{discussion.replies.length} replies</span>
                          </div>
                        </div>
                        <MessageSquare className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                      </div>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Gallery</h2>
                <p className="text-muted-foreground mt-2">Moments captured from our community</p>
              </div>
              <Button asChild variant="ghost">
                <Link to="/gallery">
                  View All <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {gallery.slice(0, 3).map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeIn}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
                    <div className="aspect-square overflow-hidden">
                      <img
                        src={item.imageURL}
                        alt={`Photo by ${item.uploaderName}`}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">by {item.uploaderName}</span>
                        <span className="text-muted-foreground">❤ {item.likes}</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
