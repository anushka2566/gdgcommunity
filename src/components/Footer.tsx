import { Instagram, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import gdgLogo from "@/assets/gdglogo.jpg";

export const Footer = () => {
  return (
    <footer className="border-t bg-muted/50">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <img src={gdgLogo} alt="GDG Logo" className="h-8 w-8 rounded-lg object-cover" />
              <span className="font-bold">GDG Community</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Building the future, one innovation at a time.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Quick Links</h3>
            <nav className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/events" className="hover:text-primary transition-colors">Events</Link>
              <Link to="/gallery" className="hover:text-primary transition-colors">Gallery</Link>
              <Link to="/discussions" className="hover:text-primary transition-colors">Discussions</Link>
            </nav>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Contact Team</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>Teena - 8885329147</p>
              <p>Yaswitha - 9666439696</p>
              <p>Keerthi - 8328240678</p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Connect</h3>
            <div className="flex gap-4">
              <a 
                href="https://www.linkedin.com/company/gdg-gvpcew" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-[#0077B5] transition-colors"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a 
                href="https://www.instagram.com/gdg_gvpcew" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-[#E4405F] transition-colors"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a 
                href="mailto:contact@gdggvpcew.com" 
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>© 2025 GDG Community. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
