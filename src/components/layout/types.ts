import type React from 'react';
import { type LinkProps } from '@tanstack/react-router';

type User = {
    name: string;
    email: string;
    avatar: string;
};

type BaseNavItem = {
    title: string;
    badge?: string;
    icon?: React.ElementType;
};

type NavLink = BaseNavItem & {
    url: LinkProps['to'] | (string & {});
    items?: never;
};

type NavCollapsible = BaseNavItem & {
    items: (BaseNavItem & { url: LinkProps['to'] | (string & {}) })[];
    url?: never;
};

type NavItem = NavCollapsible | NavLink;

type SidebarData = {
    user: User;
    navItems: NavItem[];
};

export type { SidebarData, NavItem, NavCollapsible, NavLink };
