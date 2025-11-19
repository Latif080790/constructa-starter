"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { useSession } from "@/lib/auth-client"
import { useRBAC } from "@/components/providers/rbac-provider"
import {
  IconChartBar,
  IconDashboard,
  IconDatabase,
  IconFileDescription,
  IconFolder,
  IconHelp,
  IconHome,
  IconPigMoney,
  IconSearch,
  IconSettings,
  IconTruck,
  IconUsers,
  IconShieldCheck,
  IconRobot,
  IconReceipt,
} from "@tabler/icons-react"

import { NavDocuments } from "@/components/nav-documents"
import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession()
  const { hasRole, hasPermission } = useRBAC()

  const userData = session?.user ? {
    name: session.user.name || "User",
    email: session.user.email,
    avatar: session.user.image || "/codeguide-logo.png",
  } : {
    name: "Guest",
    email: "guest@example.com",
    avatar: "/codeguide-logo.png",
  }

  // Define navigation items based on user permissions
  const navMain = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: IconDashboard,
      roles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
    },
    {
      title: "Projects",
      url: "/dashboard/projects",
      icon: IconFolder,
      roles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
      items: [
        {
          title: "All Projects",
          url: "/dashboard/projects",
          roles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
        },
        {
          title: "Create Project",
          url: "/dashboard/projects/create",
          roles: ["ADMIN", "PROJECT_MANAGER"],
        },
        {
          title: "Tasks",
          url: "/dashboard/tasks",
          roles: ["ADMIN", "PROJECT_MANAGER", "SITE_ENGINEER", "CONTRACTOR"],
        },
      ],
    },
    {
      title: "Finance & Accounting",
      url: "/dashboard/finance",
      icon: IconPigMoney,
      roles: ["ADMIN", "ACCOUNTANT", "PROJECT_MANAGER"],
      items: [
        {
          title: "Dashboard",
          url: "/dashboard/finance",
          roles: ["ADMIN", "ACCOUNTANT", "PROJECT_MANAGER"],
        },
        {
          title: "Chart of Accounts",
          url: "/dashboard/finance/accounts",
          roles: ["ADMIN", "ACCOUNTANT"],
        },
        {
          title: "Transactions",
          url: "/dashboard/finance/transactions",
          roles: ["ADMIN", "ACCOUNTANT"],
        },
        {
          title: "Accounts Payable",
          url: "/dashboard/finance/payable",
          roles: ["ADMIN", "ACCOUNTANT"],
        },
        {
          title: "Accounts Receivable",
          url: "/dashboard/finance/receivable",
          roles: ["ADMIN", "ACCOUNTANT"],
        },
      ],
    },
    {
      title: "Logistics & Materials",
      url: "/dashboard/logistics",
      icon: IconTruck,
      roles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
      items: [
        {
          title: "Overview",
          url: "/dashboard/logistics",
          roles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
        },
        {
          title: "Vendors",
          url: "/dashboard/vendors",
          roles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT"],
        },
        {
          title: "Materials",
          url: "/dashboard/materials",
          roles: ["ADMIN", "PROJECT_MANAGER", "SITE_ENGINEER"],
        },
        {
          title: "Material Requests",
          url: "/dashboard/material-requests",
          roles: ["ADMIN", "PROJECT_MANAGER", "SITE_ENGINEER"],
        },
        {
          title: "Purchase Orders",
          url: "/dashboard/purchase-orders",
          roles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT"],
        },
        {
          title: "Inventory",
          url: "/dashboard/inventory",
          roles: ["ADMIN", "PROJECT_MANAGER", "SITE_ENGINEER"],
        },
      ],
    },
    {
      title: "Documents",
      url: "/dashboard/documents",
      icon: IconFileDescription,
      roles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
    },
  ]

  const navSecondary = [
    {
      title: "AI Assistant",
      url: "/dashboard/ai-assistant",
      icon: IconRobot,
      roles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
    },
    {
      title: "Admin",
      url: "/dashboard/admin",
      icon: IconShieldCheck,
      roles: ["ADMIN"],
      items: [
        {
          title: "Users",
          url: "/dashboard/admin/users",
          roles: ["ADMIN"],
        },
        {
          title: "Roles & Permissions",
          url: "/dashboard/admin/roles",
          roles: ["ADMIN"],
        },
        {
          title: "System Settings",
          url: "/dashboard/admin/settings",
          roles: ["ADMIN"],
        },
      ],
    },
    {
      title: "Settings",
      url: "/dashboard/settings",
      icon: IconSettings,
      roles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
    },
    {
      title: "Help",
      url: "/dashboard/help",
      icon: IconHelp,
      roles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT", "SITE_ENGINEER", "CONTRACTOR", "VIEWER"],
    },
  ]

  const documents = [
    {
      name: "Reports",
      url: "/dashboard/reports",
      icon: IconChartBar,
      roles: ["ADMIN", "PROJECT_MANAGER", "ACCOUNTANT"],
    },
    {
      name: "Invoices",
      url: "/dashboard/invoices",
      icon: IconReceipt,
      roles: ["ADMIN", "ACCOUNTANT"],
    },
  ]

  // Filter navigation items based on user roles
  const filterNavItems = (items: any[], userRoles: string[]) => {
    return items.filter(item => {
      const hasRequiredRole = item.roles && item.roles.some((role: string) => userRoles.includes(role));
      if (item.items) {
        item.items = filterNavItems(item.items, userRoles);
      }
      return hasRequiredRole;
    });
  }

  const userRoles = session?.user?.roles || [];
  const filteredNavMain = filterNavItems(navMain, userRoles);
  const filteredNavSecondary = filterNavItems(navSecondary, userRoles);
  const filteredDocuments = filterNavItems(documents, userRoles);
  
  const userData = session?.user ? {
    name: session.user.name || "User",
    email: session.user.email,
    avatar: session.user.image || "/codeguide-logo.png",
  } : {
    name: "Guest",
    email: "guest@example.com", 
    avatar: "/codeguide-logo.png",
  }

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/">
                <Image src="/codeguide-logo.png" alt="Constructa ERP" width={32} height={32} className="rounded-lg" />
                <span className="text-base font-semibold font-parkinsans">Constructa ERP</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={filteredNavMain} />
        <NavDocuments items={filteredDocuments} />
        <NavSecondary items={filteredNavSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
    </Sidebar>
  )
}
