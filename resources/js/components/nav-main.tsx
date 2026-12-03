import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

function normalizedPath(url: string): string {
    return new URL(url, 'http://localhost').pathname.replace(/\/+$/, '') || '/';
}

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const page = usePage();
    const currentPath = normalizedPath(page.url);

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>Management</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={
                                item.isActive === true ||
                                currentPath === normalizedPath(item.url) ||
                                currentPath.startsWith(`${normalizedPath(item.url)}/`)
                            }
                            tooltip={item.title}
                        >
                            <Link href={item.url} prefetch>
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
