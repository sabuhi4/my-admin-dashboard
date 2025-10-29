import { type ReactNode } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import { IconChevronRight } from '@tabler/icons-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { Badge } from '../ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { type NavCollapsible, type NavItem, type NavLink } from './types';

export function NavItems({ items }: { items: NavItem[] }) {
    const { state, isMobile } = useSidebar();
    const href = useLocation({ select: location => location.href });
    return (
        <SidebarGroup>
            <SidebarMenu>
                {items.map(item => {
                    const key = `${item.title}-${item.url}`;

                    if (!item.items) return <SidebarMenuLink key={key} item={item} href={href} />;

                    if (state === 'collapsed' && !isMobile)
                        return <SidebarMenuCollapsedDropdown key={key} item={item} href={href} />;

                    return <SidebarMenuCollapsible key={key} item={item} href={href} />;
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}

function NavBadge({ children }: { children: ReactNode }) {
    return <Badge className='rounded-full px-1 py-0 text-xs'>{children}</Badge>;
}

function SidebarMenuLink({ item, href }: { item: NavLink; href: string }) {
    const { setOpenMobile } = useSidebar();
    const ItemIcon = item.icon;

    return (
        <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={checkIsActive(href, item)} tooltip={item.title}>
                <Link to={item.url} onClick={() => setOpenMobile(false)}>
                    {ItemIcon ? <ItemIcon /> : null}
                    <span>{item.title}</span>
                    {item.badge ? <NavBadge>{item.badge}</NavBadge> : null}
                </Link>
            </SidebarMenuButton>
        </SidebarMenuItem>
    );
}

function SidebarMenuCollapsible({ item, href }: { item: NavCollapsible; href: string }) {
    const { setOpenMobile } = useSidebar();
    const ItemIcon = item.icon;

    return (
        <Collapsible
            asChild
            defaultOpen={checkIsActive(href, item, true)}
            className='group/collapsible'
        >
            <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={item.title}>
                        {ItemIcon ? <ItemIcon /> : null}
                        <span>{item.title}</span>
                        {item.badge ? <NavBadge>{item.badge}</NavBadge> : null}
                        <IconChevronRight className='ms-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
                    </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent className='CollapsibleContent'>
                    <SidebarMenuSub>
                        {item.items.map(subItem => {
                            const SubItemIcon = subItem.icon;

                            return (
                                <SidebarMenuSubItem key={subItem.title}>
                                    <SidebarMenuSubButton
                                        asChild
                                        isActive={checkIsActive(href, subItem)}
                                    >
                                        <Link to={subItem.url} onClick={() => setOpenMobile(false)}>
                                            {SubItemIcon ? <SubItemIcon /> : null}
                                            <span>{subItem.title}</span>
                                            {subItem.badge ? <NavBadge>{subItem.badge}</NavBadge> : null}
                                        </Link>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            );
                        })}
                    </SidebarMenuSub>
                </CollapsibleContent>
            </SidebarMenuItem>
        </Collapsible>
    );
}

function SidebarMenuCollapsedDropdown({ item, href }: { item: NavCollapsible; href: string }) {
    const ItemIcon = item.icon;

    return (
        <SidebarMenuItem>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <SidebarMenuButton tooltip={item.title} isActive={checkIsActive(href, item)}>
                        {ItemIcon ? <ItemIcon /> : null}
                        <span>{item.title}</span>
                        {item.badge ? <NavBadge>{item.badge}</NavBadge> : null}
                        <IconChevronRight className='ms-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
                    </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent side='right' align='start' sideOffset={4}>
                    <DropdownMenuLabel>
                        {item.title} {item.badge ? `(${item.badge})` : ''}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {item.items.map(sub => {
                        const SubIcon = sub.icon;

                        return (
                            <DropdownMenuItem key={`${sub.title}-${sub.url}`} asChild>
                                <Link
                                    to={sub.url}
                                    className={`${checkIsActive(href, sub) ? 'bg-secondary' : ''}`}
                                >
                                    {SubIcon ? <SubIcon /> : null}
                                    <span className='max-w-52 text-wrap'>{sub.title}</span>
                                    {sub.badge ? <span className='ms-auto text-xs'>{sub.badge}</span> : null}
                                </Link>
                            </DropdownMenuItem>
                        );
                    })}
                </DropdownMenuContent>
            </DropdownMenu>
        </SidebarMenuItem>
    );
}

function checkIsActive(href: string, item: NavItem, mainNav = false) {
    return (
        href === item.url || // /endpint?search=param
        href.split('?')[0] === item.url || // endpoint
        !!item?.items?.filter(i => i.url === href).length || // if child nav is active
        (mainNav && href.split('/')[1] !== '' && href.split('/')[1] === item?.url?.split('/')[1])
    );
}
