import { useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Profile {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  is_premium: boolean;
  premium_expires_at: string | null;
  created_at: string;
  updated_at: string;
}

type ProfileUpdates = Partial<Pick<Profile, 'display_name' | 'avatar_url'>>;

const PROFILE_UPDATED_EVENT = 'alkeplay-profile-updated';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(() => localStorage.getItem('guestMode') === 'true');
  const { toast } = useToast();

  useEffect(() => {
    const handleProfileUpdated = (event: Event) => {
      setProfile((event as CustomEvent<Profile>).detail);
    };
    window.addEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);

    // Check for guest mode in localStorage
    const guestMode = localStorage.getItem('guestMode') === 'true';
    setIsGuest(guestMode);

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Clear guest mode when user signs in
          localStorage.removeItem('guestMode');
          setIsGuest(false);
          
          // Fetch user profile
          setTimeout(async () => {
            const { data: profileData } = await supabase
              .from('profiles')
              .select('*')
              .eq('user_id', session.user.id)
              .single();
            
            setProfile(profileData);
          }, 0);
        } else {
          setProfile(null);
        }
        
        setLoading(false);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        localStorage.removeItem('guestMode');
        setIsGuest(false);
        supabase
          .from('profiles')
          .select('*')
          .eq('user_id', session.user.id)
          .single()
          .then(({ data: profileData }) => {
            setProfile(profileData);
          });
      }
      
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
      window.removeEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);
    };
  }, []);

  const signUp = async (email: string, password: string, displayName?: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          display_name: displayName || email.split('@')[0]
        }
      }
    });

    if (!error) {
      // Silent success - confirmation needed
      toast({
        title: "Check your email",
        description: "We've sent you a confirmation link to complete your registration.",
      });
    } else {
      toast({
        title: "Sign up failed",
        description: error.message,
        variant: "destructive",
      });
    }

    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      toast({
        description: "Invalid email or password. Please try again.",
        variant: "destructive",
      });
    }

    return { error };
  };

  const signInWithSocial = async (provider: 'google' | 'facebook' | 'twitter') => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: redirectUrl
      }
    });

    // Silent - let UI handle auth state changes

    return { error };
  };

  const continueAsGuest = () => {
    localStorage.setItem('guestMode', 'true');
    setIsGuest(true);
    // Silent guest mode entry
  };

  const updateProfileDetails = async (updates: ProfileUpdates) => {
    if (!user) {
      return { error: new Error('Please sign in to update your profile.') };
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      return { error };
    }

    setProfile(data);
    window.dispatchEvent(new CustomEvent<Profile>(PROFILE_UPDATED_EVENT, { detail: data }));
    return { error: null };
  };

  const signOut = async () => {
    // Stop any playing music immediately when the user signs out
    window.dispatchEvent(new Event('alkeplay-signout'));
    try {
      const { error } = await supabase.auth.signOut();
      
      // Clear guest mode
      localStorage.removeItem('guestMode');
      setIsGuest(false);
      
      if (error) {
        console.error('Sign out error:', error);
        toast({
          title: "Sign out failed",
          description: error.message || "An unexpected error occurred during sign out",
          variant: "destructive",
        });
        return { error };
      }
      
      toast({
        title: "Signed out successfully",
        description: "You have been signed out of your account",
      });
      
      return { error: null };
    } catch (err) {
      console.error('Unexpected sign out error:', err);
      const error = { message: 'An unexpected error occurred' };
      toast({
        title: "Sign out failed", 
        description: "An unexpected error occurred during sign out",
        variant: "destructive",
      });
      return { error };
    }
  };

  return {
    user,
    session,
    profile,
    loading,
    isGuest,
    signUp,
    signIn,
    signInWithSocial,
    continueAsGuest,
    updateProfileDetails,
    signOut,
    isPremium: profile?.is_premium || false,
    isAuthenticated: !!user || isGuest
  };
};