import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import {
    Building2,
    ClipboardList,
    LayoutGrid,
    Leaf,
    Recycle,
} from 'lucide-react';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        url: route('dashboard'),
        icon: LayoutGrid,
    },
    {
        title: 'Manage Disposal Facilities',
        url: route('disposal-facilities.index'),
        icon: Building2,
    },
    {
        title: 'Manage Waste Categories',
        url: route('waste-categories.index'),
        icon: Recycle,
    },
    {
        title: 'Manage Disposal Manifests',
        url: route('disposal-manifests.index'),
        icon: ClipboardList,
    },
];

const footerNavItems: NavItem[] = [];

export function AppSidebar() {
    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="[--sidebar-background:#ffffff] [--sidebar-foreground:#374151] [--sidebar-primary:#15803d] [--sidebar-primary-foreground:#ffffff] [--sidebar-accent:#f0fdf4] [--sidebar-accent-foreground:#166534] [--sidebar-border:#e5e7eb] [--sidebar-ring:#16a34a]"
        >
            <SidebarHeader className="gap-1 border-b border-sidebar-border px-3 py-4">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="hover:bg-transparent">
                            <Link href={route('dashboard')} prefetch aria-label="Waste Management System dashboard">
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-green-700 text-white">
                                    <Leaf className="size-5" aria-hidden="true" />
                                </span>
                                <span className="ml-1 grid min-w-0 flex-1 text-left group-data-[collapsible=icon]:hidden">
                                    <span className="truncate text-[11px] font-bold tracking-wide text-green-800">
                                        WASTE MANAGEMENT SYSTEM
                                    </span>
                                </span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <div className="px-2 pt-2 group-data-[collapsible=icon]:hidden">
                    <h2 className="text-base font-semibold tracking-tight text-gray-900">
                        Dashboard
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-gray-500">
                        Hazardous Material Collection Tracker
                    </p>
                </div>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
