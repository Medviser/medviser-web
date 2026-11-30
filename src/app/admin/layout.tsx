import { Sidebar, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AppSidebarFooter from "@/components/sidebar/footer";
import { TooltipProvider } from "@/components/ui/tooltip";
import AppSidebarList from "@/components/sidebar/content";
import AppSidebarHeader from "@/components/sidebar/header";
import { redirect } from "next/navigation";
import { getUserWithPermission } from "@/lib/auth/permissions/get-user-with-permission";

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
     const user = await getUserWithPermission({
          dashboard: ["read"]
     });
     if (!user) {
          redirect("/");
     }
     return (
          <TooltipProvider>
               <SidebarProvider>
                    <Sidebar collapsible="icon">
                         <AppSidebarHeader/>
                         <AppSidebarList/>
                         <AppSidebarFooter />
                    </Sidebar>
                    <div className="relative min-h-dvh w-full min-w-0 p-3">
                         <div className="fixed inset-0 -z-10 bg-linear-to-tl from-primary/50 to-background"/>
                         <main className="space-y-3">
                              <SidebarTrigger />
                              {children}
                         </main>
                    </div>
               </SidebarProvider>
          </TooltipProvider>
     );
}