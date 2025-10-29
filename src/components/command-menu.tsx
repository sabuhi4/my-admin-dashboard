import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
    IconChevronRight,
    IconDeviceLaptop,
    IconMoon,
    IconSun,
} from '@tabler/icons-react';
import { useSearch } from '@/context/search-provider';
import { useTheme } from '@/context/theme-provider';
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from '@/components/ui/command';
import { sidebarData } from './layout/data/sidebar-data';
import { ScrollArea } from './ui/scroll-area';

export function CommandMenu() {
    const navigate = useNavigate();
    const { setTheme } = useTheme();
    const { open, setOpen } = useSearch();

    const runCommand = React.useCallback(
        (command: () => unknown) => {
            setOpen(false);
            command();
        },
        [setOpen]
    );

    return (
        <CommandDialog modal open={open} onOpenChange={setOpen}>
            <CommandInput placeholder='Type a command or search...' />
            <CommandList>
                <ScrollArea type='hover' className='h-72 pe-1'>
                    <CommandEmpty>No results found.</CommandEmpty>
                    <CommandGroup heading='Navigation'>
                        {sidebarData.navItems.map((navItem, i) => {
                            const NavItemIcon = navItem.icon;

                            if (navItem.url)
                                return (
                                    <CommandItem
                                        key={`${navItem.url}-${i}`}
                                        value={navItem.title}
                                        onSelect={() => {
                                            runCommand(() =>
                                                navigate({
                                                    to: navItem.url,
                                                })
                                            );
                                        }}
                                    >
                                        <div className='flex items-center justify-center'>
                                            {NavItemIcon ? (
                                                <NavItemIcon className='text-muted-foreground size-4' />
                                            ) : null}
                                        </div>
                                        {navItem.title}
                                    </CommandItem>
                                );

                            return navItem.items?.map((subItem, j) => {
                                const SubItemIcon = subItem.icon;
                                const Icon = SubItemIcon || NavItemIcon;

                                return (
                                    <CommandItem
                                        key={`${navItem.title}-${subItem.url}-${j}`}
                                        value={`${navItem.title}-${subItem.url}`}
                                        onSelect={() => {
                                            runCommand(() => navigate({ to: subItem.url }));
                                        }}
                                    >
                                        <div className='flex size-4 items-center justify-center'>
                                            {Icon ? <Icon className='text-muted-foreground size-4' /> : null}
                                        </div>
                                        {navItem.title} <IconChevronRight /> {subItem.title}
                                    </CommandItem>
                                );
                            });
                        })}
                    </CommandGroup>
                    <CommandSeparator />
                    <CommandGroup heading='Theme'>
                        <CommandItem onSelect={() => runCommand(() => setTheme('light'))}>
                            <IconSun className={'text-muted-foreground size-4'} />{' '}
                            <span>Light</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setTheme('dark'))}>
                            <IconMoon className='text-muted-foreground size-4 scale-90' />
                            <span>Dark</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setTheme('auto'))}>
                            <IconDeviceLaptop className={'text-muted-foreground size-4'} />
                            <span>System</span>
                        </CommandItem>
                    </CommandGroup>
                </ScrollArea>
            </CommandList>
        </CommandDialog>
    );
}
