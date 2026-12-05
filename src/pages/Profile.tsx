import { useEffect, useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AvatarUpload } from "@/components/AvatarUpload";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate, Navigate } from "react-router-dom";
import { User, LogOut, ArrowLeft, Loader2 } from "lucide-react";
import { DeleteAccount } from '@/components/DeleteAccount';
import { AppVersion } from '@/components/AppVersion';
import { toast } from "sonner";

const Profile = () => {
  const { user, profile, isGuest, signOut, loading, updateProfileDetails } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [savingName, setSavingName] = useState(false);

  useEffect(() => {
    setDisplayName(profile?.display_name || '');
  }, [profile?.display_name]);

  if (!loading && (isGuest || !user)) {
    return <Navigate to="/auth" replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0FA0CE] via-[#222222] to-[#1EAEDB] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white/80">Loading profile...</p>
        </div>
      </div>
    );
  }

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const handleSaveDisplayName = async () => {
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      toast.error('Please enter a display name.');
      return;
    }

    setSavingName(true);
    const { error } = await updateProfileDetails({ display_name: trimmedName });
    setSavingName(false);

    if (error) {
      toast.error(error.message || 'Could not update your display name.');
      return;
    }

    setDisplayName(trimmedName);
    toast.success('Display name updated successfully!');
  };

  const savedDisplayName = profile?.display_name || '';
  const nameHasChanged = displayName.trim() !== savedDisplayName;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-[#0FA0CE] via-[#222222] to-[#1EAEDB]">
        <AppSidebar />
        <div className="flex-1 overflow-auto pb-16">
          <Header />
          <div className="container mx-auto px-6 py-8">
            <div className="max-w-4xl mx-auto">
              <Button
                variant="ghost"
                onClick={() => navigate('/')}
                className="text-white hover:text-[#1EAEDB] mb-6"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>

              <Card className="glass-card border-white/20 mb-8">
                <CardHeader>
                  <div className="flex items-center gap-6">
                    <AvatarUpload size="xl" />
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-white text-2xl truncate mb-2">
                        {profile?.display_name || user?.email}
                      </CardTitle>
                      <Badge variant="secondary" className="bg-gradient-to-r from-[#1EAEDB] to-[#0FA0CE]">
                        Listener
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              <div className="grid lg:grid-cols-2 gap-6">
                <Card className="glass-card border-white/20">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Account Information
                    </CardTitle>
                    <CardDescription className="text-white/70">
                      Your account details and preferences
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="display-name" className="text-white font-medium">Display Name</Label>
                      <Input
                        id="display-name"
                        value={displayName}
                        onChange={(event) => setDisplayName(event.target.value)}
                        maxLength={50}
                        autoComplete="name"
                        className="bg-white/10 border-white/20 text-white mt-1"
                      />
                      <Button
                        onClick={handleSaveDisplayName}
                        disabled={savingName || !nameHasChanged || !displayName.trim()}
                        className="mt-3 bg-gradient-to-r from-[#1EAEDB] to-[#0FA0CE] text-white"
                      >
                        {savingName && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        {savingName ? 'Saving...' : 'Save Display Name'}
                      </Button>
                    </div>
                    <div>
                      <Label htmlFor="email" className="text-white font-medium">Email</Label>
                      <Input
                        id="email"
                        value={user?.email || ''}
                        readOnly
                        className="bg-white/10 border-white/20 text-white mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-white font-medium">Member Since</Label>
                      <p className="text-white/70 text-sm mt-1">
                        {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Recently joined'}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-card border-white/20">
                  <CardHeader>
                    <CardTitle className="text-white">Account</CardTitle>
                    <CardDescription className="text-white/70">
                      Account management
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={handleSignOut}
                      variant="outline"
                      className="w-full border-red-400/20 text-red-400 hover:bg-red-400/10"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </Button>
                    <div className="mt-4"><DeleteAccount /></div>
                    <AppVersion />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
          <Footer />
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Profile;
