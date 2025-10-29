import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { blogPostsQueryOptions } from '@/lib/api/queries.ts';
import { type BlogPostDto } from '@/lib/api/schemas.ts';
import { deleteBlogPost } from '@/lib/api/service.ts';
import { ConfirmDialog } from '@/components/confirm-dialog.tsx';

const STATIC_SKILL_ID = '22222222-1111-1111-1111-444444444444';

type BlogPostDeleteDialogProps = {
    blogPost: BlogPostDto;
    trigger: React.ReactNode;
};

export function BlogPostDeleteDialog({ blogPost, trigger }: BlogPostDeleteDialogProps) {
    const queryClient = useQueryClient();

    const deleteMutation = useMutation({
        mutationFn: deleteBlogPost,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: blogPostsQueryOptions({ skillId: STATIC_SKILL_ID }).queryKey,
            });
        },
    });

    return (
        <ConfirmDialog
            destructive
            handleConfirm={() => {
                deleteMutation.mutate(blogPost.id);
            }}
            className='max-w-md'
            title={`Delete blog post: ${blogPost.title}?`}
            desc={
                <div className={'flex flex-col'}>
                    <span>
                        You are about to delete the blog post <strong>{blogPost.title}</strong>.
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
