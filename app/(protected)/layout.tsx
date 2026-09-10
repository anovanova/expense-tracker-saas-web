import "../globals.css";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/ui/custom/appSidebar";
import { AuthProvider } from "../providers/AuthProvider";
import { jwtDecode } from "../lib/jwtDecode";

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const userId = await jwtDecode();

  return (
    <div className="h-full flex flex-col">
      <AuthProvider initialUserId={userId}>
        <SidebarProvider>
          <AppSidebar />
          <main className="h-screen w-full">
            <SidebarTrigger />
            {children}
          </main>
        </SidebarProvider>
      </AuthProvider>
    </div>
  );
}
