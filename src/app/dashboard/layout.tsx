import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { UserNav } from "@/components/dashboard/user-nav";
import { Toaster } from "@/components/ui/toaster";
import { FirebaseProvider, initializeFirebase } from "@/firebase";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { app, auth, firestore } = initializeFirebase();
  return (
    <FirebaseProvider app={app} auth={auth} firestore={firestore}>
      <SidebarProvider>
        <div className="min-h-screen">
          <Sidebar>
            <SidebarNav />
          </Sidebar>
          <SidebarInset>
            <header className="flex h-14 items-center justify-between gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:h-[60px] lg:px-6 sticky top-0 z-30">
              <SidebarTrigger className="lg:hidden" />
              <div className="flex-1 text-center"></div>
              <UserNav />
            </header>
            <main className="flex-1 p-4 lg:p-6">
              {children}
            </main>
          </SidebarInset>
        </div>
        <Toaster />
      </SidebarProvider>
    </FirebaseProvider>
  );
}
