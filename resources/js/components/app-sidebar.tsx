import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    ClipboardList,
    CreditCard,
    FolderGit2,
    LayoutGrid,
    MenuSquare,
    Table2,
    Users,
    Utensils,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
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
import { dashboard } from '@/routes';
import admin from '@/routes/admin';
import type { Auth, NavItem } from '@/types';

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: FolderGit2,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const role = auth.user.role;

    const mainNavItems: NavItem[] = [
        {
            title: 'Dashboard',
            href: role === 'admin' || role === 'cashier' || role === 'kitchen' ? admin.dashboard() : dashboard(),
            icon: LayoutGrid,
        },
        {
            title: 'Pesanan',
            href: admin.orders.index(),
            icon: ClipboardList,
        },
        ...(role === 'admin' || role === 'cashier'
            ? [
                  {
                      title: 'Pembayaran',
                      href: admin.payment.index(),
                      icon: CreditCard,
                  } satisfies NavItem,
              ]
            : []),
        ...(role === 'admin'
            ? [
                  {
                      title: 'Meja',
                      href: admin.tables.index(),
                      icon: Table2,
                  },
                  {
                      title: 'Kategori',
                      href: admin.categories.index(),
                      icon: MenuSquare,
                  },
                  {
                      title: 'Produk',
                      href: admin.products.index(),
                      icon: Utensils,
                  },
                  {
                      title: 'Pengguna',
                      href: admin.users.index(),
                      icon: Users,
                  },
              ]
            : []),
        ...(role === 'admin' || role === 'cashier'
            ? [
                  {
                      title: 'Laporan',
                      href: admin.reports.index(),
                      icon: BookOpen,
                  } satisfies NavItem,
              ]
            : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link
                                href={role === 'admin' || role === 'cashier' || role === 'kitchen' ? admin.dashboard() : dashboard()}
                                prefetch
                            >
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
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
