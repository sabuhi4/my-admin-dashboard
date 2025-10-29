import React from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { blogPostsQueryOptions } from '@/lib/api/queries.ts';
import { type BlogPostDto } from '@/lib/api/schemas.ts';
import { createBlogPost, updateBlogPost } from '@/lib/api/service.ts';
import { Button } from '@/components/ui/button.tsx';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form.tsx';
import { Input } from '@/components/ui/input.tsx';
import { Textarea } from '@/components/ui/textarea.tsx';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select.tsx';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet.tsx';

const STATIC_SKILL_ID = '22222222-1111-1111-1111-444444444444';

const BlogPostMutateForm = z.object({
    skillId: z.string().min(1, 'Skill ID is required.'),
    title: z.string().min(1, 'Title is required.'),
    slug: z.string().min(1, 'Slug is required.'),
    excerpt: z.string().min(10, 'Excerpt must be at least 10 characters.'),
    content: z.string().min(50, 'Content must be at least 50 characters.'),
    publishedDate: z.string().min(1, 'Published date is required.'),
    status: z.enum(['draft', 'published']),
    tags: z.string().min(1, 'At least one tag is required.'),
    readingTime: z.number().int().min(1, 'Reading time must be at least 1 minute.'),
    viewCount: z.number().int().min(0, 'View count must be at least 0.'),
});

type BlogPostMutateForm = z.infer<typeof BlogPostMutateForm>;

type BlogPostsMutateDrawerProps = {
    blogPost?: BlogPostDto;
    trigger: React.ReactNode;
};

export function BlogPostsMutateDrawer({ blogPost, trigger }: BlogPostsMutateDrawerProps) {
    const isUpdate = blogPost !== undefined;

    const queryClient = useQueryClient();

    const form = useForm<BlogPostMutateForm>({
        resolver: zodResolver(BlogPostMutateForm),
        defaultValues: isUpdate
            ? {
                  ...blogPost,
                  tags: blogPost.tags.join(', '),
              }
            : {
                  skillId: STATIC_SKILL_ID,
                  title: '',
                  slug: '',
                  excerpt: '',
                  content: '',
                  publishedDate: new Date().toISOString().split('T')[0],
                  status: 'draft',
                  tags: '',
                  readingTime: 5,
                  viewCount: 0,
              },
    });

    const createMutation = useMutation({
        mutationFn: (payload: BlogPostMutateForm) => {
            const formattedPayload = {
                ...payload,
                tags: payload.tags.split(',').map(t => t.trim()),
            };
            return createBlogPost(formattedPayload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: blogPostsQueryOptions({ skillId: STATIC_SKILL_ID }).queryKey,
            });
            form.reset();
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: BlogPostMutateForm }) => {
            const formattedPayload = {
                ...payload,
                tags: payload.tags.split(',').map(t => t.trim()),
            };
            return updateBlogPost(id, formattedPayload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: blogPostsQueryOptions({ skillId: STATIC_SKILL_ID }).queryKey,
            });
            form.reset();
        },
    });

    const onSubmit = (data: BlogPostMutateForm) => {
        if (isUpdate) {
            updateMutation.mutate({ id: blogPost.id, payload: data });
        } else {
            createMutation.mutate(data);
        }
    };

    return (
        <Sheet>
            <SheetTrigger asChild>{trigger}</SheetTrigger>
            <SheetContent
                side='right'
                className='flex flex-col w-full sm:max-w-xl'
                onInteractOutside={e => e.preventDefault()}
                onEscapeKeyDown={e => e.preventDefault()}
            >
                <SheetHeader className='text-start'>
                    <SheetTitle>{isUpdate ? 'Update' : 'Create'} Blog Post</SheetTitle>
                </SheetHeader>
                <Form {...form}>
                    <form
                        id='blog-posts-form'
                        onSubmit={form.handleSubmit(onSubmit)}
                        className='flex-1 space-y-4 overflow-y-auto px-6 pb-6'
                    >
                        <FormField
                            control={form.control}
                            name='title'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Title</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder='Getting Started with React Hooks' />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name='slug'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Slug</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder='getting-started-with-react-hooks' />
                                    </FormControl>
                                    <FormDescription>URL-friendly version of the title</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name='excerpt'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Excerpt</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            {...field}
                                            placeholder='A brief summary of the blog post...'
                                            rows={2}
                                        />
                                    </FormControl>
                                    <FormDescription>Short summary shown in listings</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name='content'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Content</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            {...field}
                                            placeholder='Full blog post content...'
                                            rows={8}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className='grid grid-cols-2 gap-4'>
                            <FormField
                                control={form.control}
                                name='status'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Status</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value='draft'>Draft</SelectItem>
                                                <SelectItem value='published'>Published</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name='publishedDate'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Published Date</FormLabel>
                                        <FormControl>
                                            <Input {...field} type='date' />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name='tags'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tags</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder='react, hooks, javascript' />
                                    </FormControl>
                                    <FormDescription>Comma-separated list of tags</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className='grid grid-cols-2 gap-4'>
                            <FormField
                                control={form.control}
                                name='readingTime'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Reading Time (minutes)</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                type='number'
                                                min='1'
                                                step='1'
                                                placeholder='5'
                                                value={field.value ?? ''}
                                                onChange={e =>
                                                    field.onChange(
                                                        e.target.value === ''
                                                            ? undefined
                                                            : e.target.valueAsNumber
                                                    )
                                                }
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name='viewCount'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>View Count</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                type='number'
                                                min='0'
                                                step='1'
                                                placeholder='0'
                                                value={field.value ?? ''}
                                                onChange={e =>
                                                    field.onChange(
                                                        e.target.value === ''
                                                            ? undefined
                                                            : e.target.valueAsNumber
                                                    )
                                                }
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name='skillId'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Skill ID</FormLabel>
                                    <FormControl>
                                        <Input {...field} disabled />
                                    </FormControl>
                                    <FormDescription>
                                        The skill this blog post is associated with
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </form>
                </Form>
                <SheetFooter className='gap-2'>
                    <Button
                        form='blog-posts-form'
                        type='submit'
                        disabled={createMutation.isPending || updateMutation.isPending}
                    >
                        {createMutation.isPending || updateMutation.isPending
                            ? 'Saving...'
                            : 'Save changes'}
                    </Button>
                    <SheetClose asChild>
                        <Button variant='outline'>Close</Button>
                    </SheetClose>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
