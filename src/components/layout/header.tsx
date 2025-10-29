import React from 'react';
import { cn } from '@/lib/utils';
import { SidebarTrigger } from '@/components/ui/sidebar';

type HeaderProps = React.HTMLAttributes<HTMLElement> & {
    fixed?: boolean;
    ref?: React.Ref<HTMLElement>;
};

export function Header({ className, fixed, children, ...props }: HeaderProps) {
    return (
        <header
            className={cn(
                'flex h-14 shrink-0 items-center gap-4 rounded-t-lg border-b px-4',
                fixed && 'header-fixed peer/header bg-card sticky top-0 z-10',
                className
            )}
            {...props}
        >
            <SidebarTrigger className='-ms-1 size-9' />
            {children}
        </header>
    );
}
