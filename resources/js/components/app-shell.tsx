import { SidebarProvider } from '@/components/ui/sidebar';
import { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import type { CSSProperties } from 'react';

interface AppShellProps {
    children: React.ReactNode;
    variant?: 'header' | 'sidebar';
}

// Charte INEC : menu latéral de 260px, replié à 72px (mode icônes)
const largeursMenu = {
    '--sidebar-width': '16.25rem',
    '--sidebar-width-icon': '4.5rem',
} as CSSProperties;

export function AppShell({ children, variant = 'header' }: AppShellProps) {
    const isOpen = usePage<SharedData>().props.sidebarOpen;

    if (variant === 'header') {
        return (
            <div className="flex min-h-screen w-full flex-col">{children}</div>
        );
    }

    return (
        <SidebarProvider defaultOpen={isOpen} style={largeursMenu}>
            {children}
        </SidebarProvider>
    );
}
