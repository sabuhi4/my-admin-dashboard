import { useMemo } from 'react';
import { DotsHorizontalIcon } from '@radix-ui/react-icons';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import {
    getCoreRowModel,
    getSortedRowModel,
    useReactTable,
    createColumnHelper,
} from '@tanstack/react-table';
import { IconPlus } from '@tabler/icons-react';
import { skillsQueryOptions } from '@/lib/api/queries.ts';
import { type SkillDto } from '@/lib/api/schemas.ts';
import { useTableState } from '@/hooks/use-table-state.ts';
import { Button } from '@/components/ui/button';
import {
    DataGrid,
    DataGridColumnVisibility,
    DataGridTable,
    DataGridTitle,
    DataGridToolbar,
} from '@/components/ui/data-grid.tsx';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { Search } from '@/components/search.tsx';
import { ThemeSwitch } from '@/components/theme-switch';
import { SkillDeleteDialog } from './-components/skill-delete-dialog';
import { SkillsMutateDrawer } from './-components/skills-mutate-drawer';

const STATIC_PROJECT_ID = '11111111-1111-1111-1111-111111111111';

export const Route = createFileRoute('/_authenticated/skills/')({
    loader: ({ context: { queryClient } }) => {
        return queryClient.ensureQueryData(skillsQueryOptions({ projectId: STATIC_PROJECT_ID }));
    },
    component: Skills,
});

const columnHelper = createColumnHelper<SkillDto>();

const skillsColumns = [
    columnHelper.accessor('id', {
        id: 'id',
        header: 'ID',
        size: 280,
        cell: ({ row }) => <div className={'truncate'}>{row.getValue('id')}</div>,
    }),
    columnHelper.accessor('projectId', {
        id: 'projectId',
        header: 'Project ID',
        size: 280,
        cell: ({ row }) => <div className={'truncate'}>{row.getValue('projectId')}</div>,
    }),
    columnHelper.accessor('name', {
        id: 'name',
        header: 'Skill Name',
        size: 200,
        cell: ({ row }) => <div className='truncate font-medium'>{row.getValue('name')}</div>,
    }),
    columnHelper.accessor('category', {
        id: 'category',
        header: 'Category',
        size: 150,
        cell: ({ row }) => {
            const category = row.getValue('category') as string;
            const colors = {
                frontend: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
                backend: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
                devops: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
                design: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
                other: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
            };
            return (
                <span className={`px-2 py-1 rounded text-xs font-medium ${colors[category as keyof typeof colors]}`}>
                    {category}
                </span>
            );
        },
    }),
    columnHelper.accessor('proficiencyLevel', {
        id: 'proficiencyLevel',
        header: 'Proficiency',
        size: 150,
        cell: ({ row }) => {
            const level = row.getValue('proficiencyLevel') as string;
            const badges = {
                beginner: '🌱 Beginner',
                intermediate: '📈 Intermediate',
                advanced: '🚀 Advanced',
                expert: '⭐ Expert',
            };
            return <div className='truncate'>{badges[level as keyof typeof badges]}</div>;
        },
    }),
    columnHelper.accessor('yearsOfExperience', {
        id: 'yearsOfExperience',
        header: 'Years of Experience',
        size: 180,
        cell: ({ row }) => {
            const years = row.getValue('yearsOfExperience') as number;
            return <div className='truncate'>{years} {years === 1 ? 'year' : 'years'}</div>;
        },
    }),
    columnHelper.accessor('icon', {
        id: 'icon',
        header: 'Icon',
        size: 100,
        cell: ({ row }) => <div className='truncate'>{row.getValue('icon') || '-'}</div>,
    }),
    columnHelper.display({
        id: 'actions',
        header: 'Actions',
        enableHiding: false,
        enableResizing: false,
        enableOrdering: false,
        size: 130,
        cell: ({ row }) => {
            const skill = row.original;

            return (
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant='ghost'
                            className='data-[state=open]:bg-muted flex h-8 w-8 p-0'
                        >
                            <DotsHorizontalIcon className='h-4 w-4' />
                            <span className='sr-only'>Open menu</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end' className='w-[160px]'>
                        <SkillsMutateDrawer
                            skill={skill}
                            trigger={
                                <DropdownMenuItem onSelect={e => e.preventDefault()}>
                                    Edit
                                </DropdownMenuItem>
                            }
                        />
                        <DropdownMenuSeparator />
                        <SkillDeleteDialog
                            skill={skill}
                            trigger={
                                <DropdownMenuItem
                                    onSelect={e => e.preventDefault()}
                                    className='text-red-600 focus:text-red-600'
                                >
                                    Delete
                                </DropdownMenuItem>
                            }
                        />
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    }),
];

const defaultColumnOrder = skillsColumns.map(column => column.id).filter(id => id !== undefined);

function Skills() {
    const tableState = useTableState({
        tableKey: 'skills',
        defaultColumnOrder,
    });

    const skillsQuery = useQuery(skillsQueryOptions({ projectId: STATIC_PROJECT_ID }));

    const tableData = useMemo(() => skillsQuery.data ?? [], [skillsQuery.data]);

    const table = useReactTable({
        data: tableData,
        columns: skillsColumns,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        columnResizeMode: 'onChange',
        enableSortingRemoval: false,
        enableHiding: true,
        state: {
            sorting: tableState.columnSorting,
            columnOrder: tableState.columnOrder,
            columnSizing: tableState.columnSizing,
            columnPinning: tableState.columnPinning,
            columnVisibility: tableState.columnVisibility,
        },
        onSortingChange: tableState.setSorting,
        onColumnOrderChange: tableState.setColumnOrder,
        onColumnSizingChange: tableState.setColumnSizing,
        onColumnPinningChange: tableState.setColumnPinning,
        onColumnVisibilityChange: tableState.setColumnVisibility,
    });

    return (
        <>
            <Header fixed>
                <Search />
                <div className='ms-auto flex items-center space-x-4'>
                    <ThemeSwitch />
                </div>
            </Header>

            <Main>
                <DataGrid
                    table={table}
                    columnCount={skillsColumns.length}
                    columnOrder={tableState.columnOrder}
                    setColumnOrder={tableState.setColumnOrder}
                >
                    <DataGridToolbar>
                        <DataGridTitle>Skills</DataGridTitle>
                        <div className='flex gap-2'>
                            <DataGridColumnVisibility />
                            <SkillsMutateDrawer
                                trigger={
                                    <Button className='space-x-1'>
                                        <span>Create</span> <IconPlus className={'size-4.5'} />
                                    </Button>
                                }
                            />
                        </div>
                    </DataGridToolbar>
                    <DataGridTable />
                </DataGrid>
            </Main>
        </>
    );
}
