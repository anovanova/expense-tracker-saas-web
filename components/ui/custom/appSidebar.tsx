"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  ChartColumn,
  Settings,
  LogOut,
  CircleUserRound,
  ChevronsUpDown,
  UserRound,
  CreditCard,
  LayoutList,
  DollarSign,
} from "lucide-react";

import { Role } from "@/app/types/role";

const items = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: ChartColumn,
    roles: ["SUPERADMIN", "USER"],
  },
  {
    title: "Accounts",
    url: "/accounts",
    icon: CreditCard,
    roles: ["USER"],
  },
  {
    title: "Categories",
    url: "/categories",
    icon: LayoutList,
    roles: ["USER"],
  },
  {
    title: "Transactions",
    url: "/transactions",
    icon: DollarSign,
    roles: ["USER"],
  },
];

const dropdownMenuItems = [
  {
    title: "Profile",
    url: "/profile",
    icon: UserRound,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
];

export function AppSidebar({ role }: { role: Role }) {
  const pathname = usePathname();

  const navItems = items.filter((item) => item.roles.includes(role));

  return (
    <Sidebar>
      <SidebarHeader className="text-center pt-5">
        <span className="font-semibold text-sm">Expense Tracker</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    size={"lg"}
                    render={<Link href={item.url} />}
                    {...(pathname === item.url && { isActive: true })}
                  >
                    <item.icon />
                    {item.title}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton size="lg">
                <CircleUserRound />
                <div className="grow">
                  <p className="font-semibold">Username</p>
                  <p className="text-sm text-gray-500">user@example.com</p>
                </div>
                <div>
                  <ChevronsUpDown />
                </div>
              </SidebarMenuButton>
            }
          />
          <DropdownMenuContent className="w-40" side="right">
            <DropdownMenuGroup>
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              {dropdownMenuItems.map((item) => (
                <DropdownMenuItem
                  key={item.title}
                  render={<Link href={item.url} />}
                >
                  <item.icon />
                  {item.title}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                variant="destructive"
                className={"text-red-600"}
              >
                <LogOut />
                Logout
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
