import React, { useMemo } from 'react';
import { IconSearch } from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import { useSearch } from '@/context/search-provider';
import { Button } from './ui/button';

type SearchProps = {
    className?: string;
    type?: React.HTMLInputTypeAttribute;
    placeholder?: string;
};

export function Search({ className = '', placeholder = 'Search' }: SearchProps) {
    const { setOpen } = useSearch();

    const os = useMemo(() => getOS(), []);

    return (
        <Button
            variant='outline'
            className={cn(
                'bg-muted/25 text-muted-foreground hover:bg-accent group relative h-8 w-full flex-1 justify-start rounded-md text-sm font-normal shadow-none sm:w-40 sm:pe-12 md:flex-none lg:w-52 xl:w-64',
                className
            )}
            onClick={() => setOpen(true)}
        >
            <IconSearch
                aria-hidden='true'
                className='absolute start-1.5 top-1/2 -translate-y-1/2'
                size={16}
            />
            <span className='ms-4'>{placeholder}</span>
            {os !== null ? (
                <kbd className='bg-muted group-hover:bg-accent pointer-events-none absolute end-[0.3rem] top-[0.3rem] hidden h-5 select-none items-center gap-1 rounded border px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex'>
                    <span className='text-xs'>{MODIFIER_KEYS[os]}</span>K
                </kbd>
            ) : null}
        </Button>
    );
}

type OS = 'mac' | 'windows' | 'linux';

function getOS(): OS | null {
    const { userAgent } = window.navigator;

    if (userAgent.indexOf('Win') !== -1) {
        return 'windows';
    } else if (userAgent.indexOf('Mac') !== -1) {
        return 'mac';
    } else if (userAgent.indexOf('Linux') !== -1) {
        return 'linux';
    }

    return null;
}

const MODIFIER_KEYS = {
    mac: '⌘',
    windows: 'Ctrl',
    linux: 'Ctrl',
} satisfies Record<OS, string>;
