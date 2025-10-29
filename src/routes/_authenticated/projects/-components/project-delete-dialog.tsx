import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { projectsQueryOptions } from '@/lib/api/queries.ts';
import { type ProjectDto } from '@/lib/api/schemas.ts';
import { deleteProject } from '@/lib/api/service.ts';
import { ConfirmDialog } from '@/components/confirm-dialog.tsx';

type ProjectDeleteDialogProps = {
    project: ProjectDto;
    trigger: React.ReactNode;
};

export function ProjectDeleteDialog({ project, trigger }: ProjectDeleteDialogProps) {
    const queryClient = useQueryClient();

    const deleteMutation = useMutation({
        mutationFn: deleteProject,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: projectsQueryOptions().queryKey });
        },
    });

    return (
        <ConfirmDialog
            destructive
            handleConfirm={() => {
                deleteMutation.mutate(project.id);
            }}
            className='max-w-md'
            title={`Delete project: ${project.name}?`}
            desc={
                <div className={'flex flex-col'}>
                    <span>
                        You are about to delete the project <strong>{project.name}</strong>.
                    </span>
                    <span>This action cannot be undone.</span>
                </div>
            }
            confirmText='Delete'
            isLoading={deleteMutation.isPending}
        >
            {trigger}
        </ConfirmDialog>
    );
}
