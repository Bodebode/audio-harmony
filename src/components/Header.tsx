import { Menu, Home, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

export const Header = () => {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const navigate = useNavigate();
  const { user, profile, isGuest, signOut } = useAuth();

  const handleSignOut = async () => {
    if (isGuest) {
      navigate('/auth');
      return;
    }

    setIsSigningOut(true);
    try {
      const { error } = await signOut();
      if (!error) {
        navigate('/auth');
      }
    } catch (err) {
      console.error('Sign out error:', err);
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <header className="p-4 md:p-6 flex justify-between items-center">
      <Button
        variant="ghost"
        size="icon"
        className="text-white h-11 w-11 md:h-10 md:w-10"
        asChild
      >
        <SidebarTrigger aria-label="Open navigation menu">
          <Menu className="h-6 w-6" />
        </SidebarTrigger>
      </Button>

      <div className="flex items-center gap-1 md:gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Go to home"
          className="text-white hover:text-[#1EAEDB] hover:bg-white/10 transition-colors duration-200 rounded-full h-11 w-11 md:h-10 md:w-10"
          onClick={() => navigate('/')}
        >
          <Home className="h-6 w-6 md:h-5 md:w-5" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open account menu"
              className="text-white hover:text-[#1EAEDB] hover:bg-white/10 transition-colors duration-200 rounded-full h-11 w-11 md:h-10 md:w-10"
            >
              <Avatar className="h-8 w-8 md:h-7 md:w-7">
                <AvatarImage src={isGuest ? undefined : profile?.avatar_url || undefined} alt="" />
                <AvatarFallback className="bg-[#1EAEDB] text-white text-sm md:text-xs">
                  {isGuest ? 'G' : profile?.display_name?.trim()?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-64 bg-menu text-menu-foreground border-menu-border shadow-xl" align="end">
            <div className="flex items-center justify-start gap-3 p-2">
              <Avatar className="h-9 w-9 shrink-0">
                <AvatarImage src={isGuest ? undefined : profile?.avatar_url || undefined} alt="" />
                <AvatarFallback className="bg-[#1EAEDB] text-white">
                  {isGuest ? <User className="h-4 w-4" /> : profile?.display_name?.trim()?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-1 flex-col space-y-1 leading-none">
                <p className="truncate font-medium text-menu-foreground">
                  {isGuest ? 'Guest User' : profile?.display_name || user?.email}
                </p>
                <p className="truncate text-sm text-menu-muted">
                  {isGuest ? 'Browsing as guest' : 'Listener'}
                </p>
              </div>
            </div>
            <DropdownMenuSeparator className="bg-menu-border" />
            <DropdownMenuItem
              onClick={() => navigate('/settings')}
              className="cursor-pointer text-menu-foreground focus:bg-menu-accent focus:text-menu-accent-foreground"
            >
              Appearance Settings
            </DropdownMenuItem>
            {!isGuest && (
              <>
                <DropdownMenuItem
                  onClick={() => navigate('/profile')}
                  className="cursor-pointer text-menu-foreground focus:bg-menu-accent focus:text-menu-accent-foreground"
                >
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-menu-border" />
              </>
            )}
            <DropdownMenuItem
              onClick={handleSignOut}
              className="cursor-pointer text-menu-foreground focus:bg-menu-accent focus:text-menu-accent-foreground"
              disabled={isSigningOut}
            >
              {isSigningOut ? 'Signing out...' : isGuest ? 'Sign Up' : 'Sign Out'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
