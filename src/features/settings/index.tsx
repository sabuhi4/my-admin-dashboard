import { Outlet } from '@tanstack/react-router';
import {
    IconDeviceDesktop,
    IconBell,
    IconPalette,
    IconTool,
    IconUserCog,
} from '@tabler/icons-react';
import { Separator } from '@/components/ui/separator';
import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { ProfileDropdown } from '@/components/profile-dropdown';
import { Search } from '@/components/search';
import { ThemeSwitch } from '@/components/theme-switch';
import { SidebarNav } from './components/sidebar-nav';

const sidebarNavItems = [
    {
        title: 'Profile',
        href: '/settings',
        icon: <IconUserCog className='size-4.5' />,
    },
    {
        title: 'Account',
        href: '/settings/account',
        icon: <IconTool className='size-4.5' />,
    },
    {
        title: 'Appearance',
        href: '/settings/appearance',
        icon: <IconPalette className='size-4.5' />,
    },
    {
        title: 'Notifications',
        href: '/settings/notifications',
        icon: <IconBell className='size-4.5' />,
    },
    {
        title: 'Display',
        href: '/settings/display',
        icon: <IconDeviceDesktop className='size-4.5' />,
    },
];

export function Settings() {
    return (
        <>
            {/* ===== Top Heading ===== */}
            <Header>
                <Search />
                <div className='ms-auto flex items-center space-x-4'>
                    <ThemeSwitch />
                    <ProfileDropdown />
                </div>
            </Header>

            <Main fixed>
                <div className='space-y-0.5'>
                    <h1 className='text-2xl font-bold tracking-tight md:text-3xl'>Settings</h1>
                    <p className='text-muted-foreground'>
                        Manage your account settings and set e-mail preferences.
                    </p>
                </div>
                <Separator className='my-4 lg:my-6' />
                <div className='flex flex-1 flex-col space-y-2 overflow-hidden md:space-y-2 lg:flex-row lg:space-x-12 lg:space-y-0'>
                    <aside className='top-0 lg:sticky lg:w-1/5'>
                        <SidebarNav items={sidebarNavItems} />
                    </aside>
                    <div className='flex w-full overflow-y-hidden p-1'>
                        <Outlet />
                    </div>
                </div>
            </Main>
        </>
    );
}
