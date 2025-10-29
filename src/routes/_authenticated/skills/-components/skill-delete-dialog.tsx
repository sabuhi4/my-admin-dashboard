import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { skillsQueryOptions } from '@/lib/api/queries.ts';
import { type SkillDto } from '@/lib/api/schemas.ts';
import { deleteSkill } from '@/lib/api/service.ts';
import { ConfirmDialog } from '@/components/confirm-dialog.tsx';

const STATIC_PROJECT_ID = '11111111-1111-1111-1111-111111111111';

type SkillDeleteDialogProps = {
    skill: SkillDto;
    trigger: React.ReactNode;
};

export function SkillDeleteDialog({ skill, trigger }: SkillDeleteDialogProps) {
    const queryClient = useQueryClient();

    const deleteMutation = useMutation({
        mutationFn: deleteSkill,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: skillsQueryOptions({ projectId: STATIC_PROJECT_ID }).queryKey,
            });
        },
    });

    return (
        <ConfirmDialog
            destructive
            handleConfirm={() => {
                deleteMutation.mutate(skill.id);
            }}
            className='max-w-md'
            title={`Delete skill: ${skill.name}?`}
            desc={
                <div className={'flex flex-col'}>
                    <span>
                        You are about to delete the skill <strong>{skill.name}</strong>.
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
