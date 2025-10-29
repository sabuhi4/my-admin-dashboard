import {
    Sidebar,
    SidebarContent,
    // SidebarFooter,
    SidebarHeader,
} from '@/components/ui/sidebar';
import { AppTitle } from './app-title';
import { sidebarData } from './data/sidebar-data';
import { NavItems } from './nav-items';

// import { NavUser } from './nav-user';

export function AppSidebar() {
    return (
        <Sidebar>
            <SidebarHeader>
                <AppTitle />
            </SidebarHeader>
            <SidebarContent>
                <NavItems items={sidebarData.navItems} />
            </SidebarContent>
            {/*<SidebarFooter>*/}
            {/*    <NavUser user={sidebarData.user} />*/}
            {/*</SidebarFooter>*/}
        </Sidebar>
    );
}
