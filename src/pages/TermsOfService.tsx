import { AppSidebar } from "@/components/Sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const TermsOfService = () => {
  return (
    <SidebarProvider>
    <div className="min-h-screen flex w-full bg-gradient-to-br from-background via-background/95 to-background/90 text-foreground">
      <AppSidebar />
      <div className="flex-1 overflow-auto">
      <Header />

      <main className="pt-16 pb-20">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-card/50 backdrop-blur-sm rounded-xl p-8 border border-border/20">
            <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Terms of Service
            </h1>

            <div className="prose prose-invert max-w-none space-y-6">
              <section>
                <h2 className="text-2xl font-semibold mb-4 text-primary">Acceptance of Terms</h2>
                <p className="text-muted-foreground leading-relaxed">
                  By accessing and using AlkePlay, you accept and agree to be bound by the terms and provisions
                  of this agreement. These Terms of Service govern your use of our music streaming platform.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-primary">Service Description</h2>
                <p className="text-muted-foreground leading-relaxed">
                  AlkePlay provides access to Bode Nathaniel's music catalogue, lyrics, and artist information.
                  The full music library is available to signed-in listeners and guests.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-primary">User Accounts</h2>
                <ul className="list-disc list-inside text-muted-foreground space-y-2">
                  <li>You must provide accurate and complete information when creating an account</li>
                  <li>You are responsible for maintaining the security of your account</li>
                  <li>You must notify us immediately of any unauthorized use of your account</li>
                  <li>One account per user; sharing accounts is prohibited</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-primary">Music Access</h2>
                <p className="text-muted-foreground leading-relaxed">
                  You can browse and play the catalogue as a guest. Creating an account lets you manage your
                  profile and save your favourites.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-primary">Acceptable Use</h2>
                <p className="text-muted-foreground leading-relaxed">
                  You agree not to use the service for any unlawful purpose or in any way that could damage,
                  disable, or impair the service. You may not attempt to gain unauthorized access to any part
                  of the service or its related systems.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-primary">Intellectual Property</h2>
                <p className="text-muted-foreground leading-relaxed">
                  All content on AlkePlay, including music, text, graphics, and software, is protected by
                  intellectual property rights. You may not copy, distribute, or create derivative works without permission.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-primary">Termination</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We reserve the right to terminate or suspend your account at any time for violations of these terms
                  or for any other reason at our sole discretion.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-primary">Contact Information</h2>
                <p className="text-muted-foreground leading-relaxed">
                  For questions about these Terms of Service, please use the artist contact section on the home page.
                </p>
              </section>

              <section>
                <p className="text-sm text-muted-foreground border-t border-border/20 pt-4">
                  Last updated: December 4, 2026
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      </div>
    </div>
    </SidebarProvider>
  );
};

export default TermsOfService;
