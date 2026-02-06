"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FlaskConical,
  BrainCircuit,
  BookText,
  FileQuestion,
  LayoutDashboard,
  Users,
  ClipboardCheck,
  CalendarCheck,
  GraduationCap,
} from "lucide-react";
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/logo";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/lab-report", label: "Lab Report Generator", icon: FlaskConical },
  { href: "/dashboard/problem-solver", label: "Problem Solver", icon: BrainCircuit },
  { href: "/dashboard/text-humanizer", label: "Text Humanizer", icon: BookText },
  { href: "/dashboard/exam-predictor", label: "Exam Predictor", icon: FileQuestion },
  { href: "/dashboard/exam-solver", label: "Exam Solver", icon: ClipboardCheck },
  { href: "/dashboard/study-planner", label: "Study Planner", icon: CalendarCheck },
  { href: "/dashboard/academic-tutor", label: "Academic Tutor", icon: GraduationCap },
];

const adminLinks = [
    { href: "/dashboard/admin/users", label: "User Management", icon: Users },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader className="p-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <Logo />
          <span className="text-lg font-headline">Hill Tech</span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {links.map((link) => (
            <SidebarMenuItem key={link.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === link.href || (link.href !== "/dashboard" && pathname.startsWith(link.href))}
                tooltip={{ children: link.label }}
              >
                <Link href={link.href}>
                  <link.icon />
                  <span>{link.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter className="p-2">
        <div className="font-semibold text-xs text-muted-foreground px-2 py-1">Admin</div>
        <SidebarMenu>
          {adminLinks.map((link) => (
             <SidebarMenuItem key={link.href}>
             <SidebarMenuButton
               asChild
               isActive={pathname === link.href || pathname.startsWith(link.href)}
               tooltip={{ children: link.label }}
             >
               <Link href={link.href}>
                 <link.icon />
                 <span>{link.label}</span>
               </Link>
             </SidebarMenuButton>
           </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
