import React from 'react';
import { useNavigate, useLocation } from '@tanstack/react-router';
import { useAuthStore } from '@/stores/auth-store';
import { ConfirmDialog } from '@/components/confirm-dialog';

interface SignOutDialogProps {
    children: React.ReactNode;
}

export function SignOutDialog({ children }: SignOutDialogProps) {
    const navigate = useNavigate();
    const location = useLocation();
    const { auth } = useAuthStore();

    const handleSignOut = () => {
        auth.reset();
        // Preserve current location for redirect after sign-in
        const currentPath = location.href;
        navigate({
            to: '/sign-in',
            search: { redirect: currentPath },
            replace: true,
        });
    };

    return (
        <ConfirmDialog
            title='Sign out'
            desc='Are you sure you want to sign out? You will need to sign in again to access your account.'
            confirmText='Sign out'
            handleConfirm={handleSignOut}
            className='sm:max-w-sm'
        >
            {children}
        </ConfirmDialog>
    );
}
