import "../globals.css";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/ui/custom/appSidebar";
import { AuthProvider } from "../providers/AuthProvider";
import { jwtDecode } from "../lib/jwtDecode";
import { Role } from "../types/role";

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId, role } = await jwtDecode();

  return (
    <div className="h-full flex flex-col">
      <AuthProvider initialUserId={userId}>
        <SidebarProvider>
          <AppSidebar role={role as Role} />
          <main className="h-screen w-full">
            <SidebarTrigger />
            {children}
          </main>
        </SidebarProvider>
      </AuthProvider>
    </div>
  );
}
