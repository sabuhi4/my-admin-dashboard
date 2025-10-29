import React from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { projectsQueryOptions } from '@/lib/api/queries.ts';
import { type ProjectDto } from '@/lib/api/schemas.ts';
import { createProject, updateProject } from '@/lib/api/service.ts';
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
import { Checkbox } from '@/components/ui/checkbox.tsx';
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

const ProjectMutateForm = z.object({
    name: z.string().min(1, 'Project name is required.'),
    description: z.string().min(10, 'Description must be at least 10 characters.'),
    techStack: z.string().min(1, 'At least one technology is required.'),
    githubUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
    liveUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
    imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
    status: z.enum(['completed', 'in-progress', 'archived']),
    category: z.string().min(1, 'Category is required.'),
    startDate: z.string().min(1, 'Start date is required.'),
    endDate: z.string().optional(),
    featured: z.boolean(),
});

type ProjectMutateForm = z.infer<typeof ProjectMutateForm>;

type ProjectMutateDrawerProps = {
    project?: ProjectDto;
    trigger: React.ReactNode;
};

export function ProjectsMutateDrawer({ project, trigger }: ProjectMutateDrawerProps) {
    const isUpdate = project !== undefined;

    const queryClient = useQueryClient();

    const form = useForm<ProjectMutateForm>({
        resolver: zodResolver(ProjectMutateForm),
        defaultValues: isUpdate
            ? {
                  ...project,
                  techStack: project.techStack.join(', '),
                  githubUrl: project.githubUrl || '',
                  liveUrl: project.liveUrl || '',
                  imageUrl: project.imageUrl || '',
                  endDate: project.endDate || '',
              }
            : {
                  name: '',
                  description: '',
                  techStack: '',
                  githubUrl: '',
                  liveUrl: '',
                  imageUrl: '',
                  status: 'in-progress',
                  category: 'Web Application',
                  startDate: new Date().toISOString().split('T')[0],
                  endDate: '',
                  featured: false,
              },
    });

    const createMutation = useMutation({
        mutationFn: (payload: ProjectMutateForm) => {
            const formattedPayload = {
                ...payload,
                techStack: payload.techStack.split(',').map(t => t.trim()),
                githubUrl: payload.githubUrl || undefined,
                liveUrl: payload.liveUrl || undefined,
                imageUrl: payload.imageUrl || undefined,
                endDate: payload.endDate || undefined,
            };
            return createProject(formattedPayload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: projectsQueryOptions().queryKey });
            form.reset();
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: ProjectMutateForm }) => {
            const formattedPayload = {
                ...payload,
                techStack: payload.techStack.split(',').map(t => t.trim()),
                githubUrl: payload.githubUrl || undefined,
                liveUrl: payload.liveUrl || undefined,
                imageUrl: payload.imageUrl || undefined,
                endDate: payload.endDate || undefined,
            };
            return updateProject(id, formattedPayload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: projectsQueryOptions().queryKey });
            form.reset();
        },
    });

    const onSubmit = (data: ProjectMutateForm) => {
        if (isUpdate) {
            updateMutation.mutate({ id: project.id, payload: data });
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
                    <SheetTitle>{isUpdate ? 'Update' : 'Create'} Project</SheetTitle>
                </SheetHeader>
                <Form {...form}>
                    <form
                        id='projects-form'
                        onSubmit={form.handleSubmit(onSubmit)}
                        className='flex-1 space-y-4 overflow-y-auto px-6 pb-6'
                    >
                        <FormField
                            control={form.control}
                            name='name'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Project Name</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder='E-Commerce Platform' />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name='description'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            {...field}
                                            placeholder='A full-featured e-commerce platform with...'
                                            rows={3}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name='techStack'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tech Stack</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder='React, Node.js, PostgreSQL' />
                                    </FormControl>
                                    <FormDescription>Comma-separated list of technologies</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className='grid grid-cols-2 gap-4'>
                            <FormField
                                control={form.control}
                                name='category'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Category</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value='Web Application'>Web Application</SelectItem>
                                                <SelectItem value='Mobile App'>Mobile App</SelectItem>
                                                <SelectItem value='API Service'>API Service</SelectItem>
                                                <SelectItem value='CLI Tool'>CLI Tool</SelectItem>
                                                <SelectItem value='Library/Package'>Library/Package</SelectItem>
                                                <SelectItem value='Desktop App'>Desktop App</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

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
                                                <SelectItem value='completed'>Completed</SelectItem>
                                                <SelectItem value='in-progress'>In Progress</SelectItem>
                                                <SelectItem value='archived'>Archived</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name='githubUrl'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>GitHub URL (Optional)</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder='https://github.com/username/repo' />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name='liveUrl'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Live URL (Optional)</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder='https://example.com' />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name='imageUrl'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Image URL (Optional)</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder='https://example.com/image.jpg' />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className='grid grid-cols-2 gap-4'>
                            <FormField
                                control={form.control}
                                name='startDate'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Start Date</FormLabel>
                                        <FormControl>
                                            <Input {...field} type='date' />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name='endDate'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>End Date (Optional)</FormLabel>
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
                            name='featured'
                            render={({ field }) => (
                                <FormItem className='flex flex-row items-start space-x-3 space-y-0'>
                                    <FormControl>
                                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                    <div className='space-y-1 leading-none'>
                                        <FormLabel>Featured Project</FormLabel>
                                        <FormDescription>
                                            Display this project prominently on your portfolio
                                        </FormDescription>
                                    </div>
                                </FormItem>
                            )}
                        />
                    </form>
                </Form>
                <SheetFooter className='gap-2'>
                    <Button
                        form='projects-form'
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
