import { Link, useLocation } from "react-router-dom";
import { Button } from "./ui/button";
import { Menu, LogOut, Shield } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import gdgLogo from "@/assets/gdglogo.jpg";

export const Navbar = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const { user, isAdmin, signOut } = useAuth();

  const links = [
    { to: "/", label: "Home" },
    { to: "/events", label: "Events" },
    { to: "/gallery", label: "Gallery" },
    { to: "/discussions", label: "Discussions" },
    { to: "/about", label: "About" },
  ];

  const NavLinks = () => (
    <>
      {links.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          className={`text-sm font-medium transition-all duration-300 hover:text-primary hover:scale-110 relative ${
            location.pathname === link.to ? "text-primary" : "text-muted-foreground"
          } after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-primary after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left`}
          onClick={() => setOpen(false)}
        >
          {link.label}
        </Link>
      ))}
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 animate-slide-down">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <img 
            src={gdgLogo} 
            alt="GDG Logo" 
            className="h-10 w-10 object-contain transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" 
          />
          <span className="text-xl font-bold animate-fade-in">GDG Community</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 animate-fade-in"
          style={{ animationDelay: "0.1s" }}
        >
          <NavLinks />
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              {isAdmin && (
                <Button asChild variant="outline" size="sm" className="hidden md:inline-flex">
                  <Link to="/admin">
                    <Shield className="h-4 w-4 mr-2" />
                    Admin
                  </Link>
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={signOut}
                className="hidden md:inline-flex"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </>
          ) : (
            <Button asChild variant="hero" size="sm" className="hidden md:inline-flex">
              <Link to="/auth">Login</Link>
            </Button>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="flex flex-col gap-4 mt-8">
                <NavLinks />
                {user ? (
                  <>
                    {isAdmin && (
                      <Button asChild variant="outline" size="sm">
                        <Link to="/admin" onClick={() => setOpen(false)}>
                          <Shield className="h-4 w-4 mr-2" />
                          Admin
                        </Link>
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => { signOut(); setOpen(false); }}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </Button>
                  </>
                ) : (
                  <Button asChild variant="hero" size="sm">
                    <Link to="/auth" onClick={() => setOpen(false)}>Login</Link>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
