import React from 'react';
import { cn } from '@/lib/utils';

type MainProps = React.HTMLAttributes<HTMLElement> & {
    fixed?: boolean;
    fluid?: boolean;
    ref?: React.Ref<HTMLElement>;
};

export function Main({ fixed, className, fluid = true, ...props }: MainProps) {
    return (
        <main
            data-layout={fixed ? 'fixed' : 'auto'}
            className={cn(
                'flex-1 p-5',
                fixed && 'flex flex-col',
                !fluid && 'mx-auto w-full max-w-7xl',
                className
            )}
            {...props}
        />
    );
}
