import { Logo } from '@/assets/logo.tsx';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';

export function AppTitle() {
    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton
                    size='lg'
                    className='gap-0 py-0 hover:bg-transparent active:bg-transparent'
                    asChild
                >
                    <div className={'flex items-center gap-2 p-2'}>
                        <div className='bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg'>
                            <Logo className={'size-4'} />
                        </div>
                        <span className='truncate font-bold'>Portfolio</span>
                    </div>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
