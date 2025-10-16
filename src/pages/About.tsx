import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, Sparkles, Target, Users, Zap, Linkedin, Instagram } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import teenaImg from "@/assets/team/teena.jpg";
import teamGroupImg from "@/assets/team/team-group.jpg";
import gdgLogo from "@/assets/gdglogo.jpg";

export default function About() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-contact-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      toast.success("Message sent successfully!");
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      toast.error("Message could not be sent. Please try again.");
      console.error(error);
    }
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const organizer = {
    name: "Teena Reddy",
    role: "GDG On Campus Organizer",
    period: "2025-2026",
    image: teenaImg,
  };

  const team = [
    { name: "Yaswitha", role: "Cybersecurity Lead" },
    { name: "Yasaswini", role: "Machine Learning Lead" },
    { name: "Sita Sowmya", role: "Cloud Engineer" },
    { name: "Keerthi Sri Reddy", role: "Full Stack Developer", phone: "8328240678" },
    { name: "Mokshagna", role: "Android Developer" },
    { name: "Kanthija", role: "Social Media Manager" },
    { name: "Susmitha Eluri", role: "Content Writer" },
    { name: "Udaya Sri", role: "Event Manager" },
  ];

  return (
    <div className="min-h-screen py-16 relative">
      <div className="container max-w-5xl">
        
        {/* Fixed Social Media Links in Bottom Right Corner */}
        <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-50">
          <a
            href="https://www.linkedin.com/company/89922652/admin/page-posts/published/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center h-12 w-12 bg-[#0A66C2] text-white rounded-full hover:scale-110 transition-transform duration-300 hover:shadow-xl shadow-lg"
            aria-label="LinkedIn"
          >
            <Linkedin className="h-6 w-6" />
          </a>
          <a
            href="https://www.instagram.com/gdg_on_campus_gvpcew/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center h-12 w-12 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white rounded-full hover:scale-110 transition-transform duration-300 hover:shadow-xl shadow-lg"
            aria-label="Instagram"
          >
            <Instagram className="h-6 w-6" />
          </a>
        </div>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          transition={{ duration: 0.5 }}
          className="space-y-16"
        >
          {/* Mission Section */}
          <div className="text-center space-y-4">
            <div className="flex justify-center mb-4">
              <img 
                src={gdgLogo} 
                alt="GDG Community Logo" 
                className="h-24 w-24 object-contain rounded-2xl shadow-lg animate-bounce-in"
              />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">About GDG Community</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Building the future, one innovation at a time. We're a community of passionate creators, thinkers, and doers at GVPCEW.
            </p>
          </div>

          {/* Values */}
          <div className="grid md:grid-cols-3 gap-6">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              transition={{ duration: 0.5 }}
            >
              <Card className="text-center hover:shadow-lg transition-all duration-300">
                <CardHeader>
                  <div className="flex justify-center mb-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <Target className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                  <CardTitle>Innovation First</CardTitle>
                  <CardDescription>
                    We believe in pushing boundaries and exploring new possibilities in technology and creativity.
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card className="text-center hover:shadow-lg transition-all duration-300">
                <CardHeader>
                  <div className="flex justify-center mb-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <Users className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                  <CardTitle>Community Driven</CardTitle>
                  <CardDescription>
                    Our strength lies in collaboration. Together, we learn, grow, and achieve extraordinary things.
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="text-center hover:shadow-lg transition-all duration-300">
                <CardHeader>
                  <div className="flex justify-center mb-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <Zap className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                  <CardTitle>Action Oriented</CardTitle>
                  <CardDescription>
                    We don't just talk about ideas – we build them. From concept to reality, we make it happen.
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          </div>

          {/* Organizer Section */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight">Our Organizer</h2>
              <p className="text-muted-foreground mt-2">Leading GDG GVPCEW</p>
            </div>
            <Card className="max-w-md mx-auto hover:shadow-xl transition-all duration-300">
              <div className="aspect-square overflow-hidden rounded-t-lg">
                <img
                  src={organizer.image}
                  alt={organizer.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">{organizer.name}</CardTitle>
                <CardDescription className="text-base">{organizer.role}</CardDescription>
                <CardDescription className="text-sm font-semibold text-primary">{organizer.period}</CardDescription>
              </CardHeader>
            </Card>
          </motion.div>

          {/* Team Section */}
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight">Meet the Team</h2>
              <p className="text-muted-foreground mt-2">The people making it all happen</p>
            </div>
            
            {/* Team Group Image */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              transition={{ duration: 0.5 }}
              className="mb-8"
            >
              <img
                src={teamGroupImg}
                alt="GDG Team"
                className="w-full max-w-4xl mx-auto rounded-lg shadow-lg"
              />
            </motion.div>

            <div className="grid md:grid-cols-4 gap-6">
              {team.map((member, idx) => (
                <motion.div
                  key={member.name}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeIn}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <Card className="hover:shadow-lg transition-all duration-300 h-full">
                    <CardHeader className="text-center">
                      <div className="flex justify-center mb-3">
                        <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-bold text-xl">
                          {member.name[0]}
                        </div>
                      </div>
                      <CardTitle className="text-base">{member.name}</CardTitle>
                      <CardDescription className="text-sm">{member.role}</CardDescription>
                    </CardHeader>
                    {member.phone && (
                      <CardContent className="text-center pt-0">
                        <a
                          href={`tel:${member.phone}`}
                          className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                        >
                          <Phone className="h-4 w-4" />
                          {member.phone}
                        </a>
                      </CardContent>
                    )}
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Contact Form */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            transition={{ duration: 0.5 }}
          >
            <Card className="max-w-2xl mx-auto">
              <CardHeader className="text-center">
                <div className="flex justify-center mb-2">
                  <Mail className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>Get in Touch</CardTitle>
                <CardDescription>Have questions? We'd love to hear from you!</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      rows={5}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" variant="hero">Send Message</Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
