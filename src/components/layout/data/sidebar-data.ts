import { IconFolderCode, IconTools, IconArticle } from '@tabler/icons-react';
import { type SidebarData } from '../types';

export const sidebarData: SidebarData = {
    user: {
        name: 'Portfolio Admin',
        email: 'admin@portfolio.com',
        avatar: '/avatars/shadcn.jpg',
    },
    navItems: [
        {
            title: 'Projects',
            url: '/projects',
            icon: IconFolderCode,
        },
        {
            title: 'Skills',
            url: '/skills',
            icon: IconTools,
        },
        {
            title: 'Blog Posts',
            url: '/blog-posts',
            icon: IconArticle,
        },
    ],
};
