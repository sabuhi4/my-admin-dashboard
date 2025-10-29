import React from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { skillsQueryOptions } from '@/lib/api/queries.ts';
import { type SkillDto } from '@/lib/api/schemas.ts';
import { createSkill, updateSkill } from '@/lib/api/service.ts';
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

const STATIC_PROJECT_ID = '11111111-1111-1111-1111-111111111111';

const SkillMutateForm = z.object({
    projectId: z.string().min(1, 'Project ID is required.'),
    name: z.string().min(1, 'Skill name is required.'),
    category: z.enum(['frontend', 'backend', 'devops', 'design', 'other']),
    proficiencyLevel: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
    yearsOfExperience: z.number().int().min(0, 'Years must be at least 0.'),
    icon: z.string().optional().or(z.literal('')),
});

type SkillMutateForm = z.infer<typeof SkillMutateForm>;

type SkillsMutateDrawerProps = {
    skill?: SkillDto;
    trigger: React.ReactNode;
};

export function SkillsMutateDrawer({ skill, trigger }: SkillsMutateDrawerProps) {
    const isUpdate = skill !== undefined;

    const queryClient = useQueryClient();

    const form = useForm<SkillMutateForm>({
        resolver: zodResolver(SkillMutateForm),
        defaultValues: isUpdate
            ? {
                  ...skill,
                  icon: skill.icon || '',
              }
            : {
                  projectId: STATIC_PROJECT_ID,
                  name: '',
                  category: 'frontend',
                  proficiencyLevel: 'intermediate',
                  yearsOfExperience: 0,
                  icon: '',
              },
    });

    const createMutation = useMutation({
        mutationFn: (payload: SkillMutateForm) => {
            const formattedPayload = {
                ...payload,
                icon: payload.icon || undefined,
            };
            return createSkill(formattedPayload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: skillsQueryOptions({ projectId: STATIC_PROJECT_ID }).queryKey,
            });
            form.reset();
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: SkillMutateForm }) => {
            const formattedPayload = {
                ...payload,
                icon: payload.icon || undefined,
            };
            return updateSkill(id, formattedPayload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: skillsQueryOptions({ projectId: STATIC_PROJECT_ID }).queryKey,
            });
            form.reset();
        },
    });

    const onSubmit = (data: SkillMutateForm) => {
        if (isUpdate) {
            updateMutation.mutate({ id: skill.id, payload: data });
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
                    <SheetTitle>{isUpdate ? 'Update' : 'Create'} Skill</SheetTitle>
                </SheetHeader>
                <Form {...form}>
                    <form
                        id='skills-form'
                        onSubmit={form.handleSubmit(onSubmit)}
                        className='flex-1 space-y-4 overflow-y-auto px-6 pb-6'
                    >
                        <FormField
                            control={form.control}
                            name='name'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Skill Name</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder='React' />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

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
                                            <SelectItem value='frontend'>Frontend</SelectItem>
                                            <SelectItem value='backend'>Backend</SelectItem>
                                            <SelectItem value='devops'>DevOps</SelectItem>
                                            <SelectItem value='design'>Design</SelectItem>
                                            <SelectItem value='other'>Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name='proficiencyLevel'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Proficiency Level</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value='beginner'>Beginner</SelectItem>
                                            <SelectItem value='intermediate'>Intermediate</SelectItem>
                                            <SelectItem value='advanced'>Advanced</SelectItem>
                                            <SelectItem value='expert'>Expert</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name='yearsOfExperience'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Years of Experience</FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            type='number'
                                            min='0'
                                            step='1'
                                            placeholder='3'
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
                            name='icon'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Icon (Optional)</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder='⚛️' />
                                    </FormControl>
                                    <FormDescription>
                                        Emoji or icon representing this skill
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name='projectId'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Project ID</FormLabel>
                                    <FormControl>
                                        <Input {...field} disabled />
                                    </FormControl>
                                    <FormDescription>
                                        The project this skill is associated with
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </form>
                </Form>
                <SheetFooter className='gap-2'>
                    <Button
                        form='skills-form'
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
