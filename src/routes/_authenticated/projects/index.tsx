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
import { projectsQueryOptions } from '@/lib/api/queries.ts';
import { type ProjectDto } from '@/lib/api/schemas.ts';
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
import { Search } from '@/components/search';
import { ThemeSwitch } from '@/components/theme-switch';
import { ProjectDeleteDialog } from './-components/project-delete-dialog';
import { ProjectsMutateDrawer } from './-components/projects-mutate-drawer';

export const Route = createFileRoute('/_authenticated/projects/')({
    loader: ({ context: { queryClient } }) => {
        return queryClient.ensureQueryData(projectsQueryOptions());
    },
    component: Projects,
});

const columnHelper = createColumnHelper<ProjectDto>();

const projectsColumns = [
    columnHelper.accessor('id', {
        id: 'id',
        header: 'ID',
        size: 280,
        cell: ({ row }) => <div className={'truncate'}>{row.getValue('id')}</div>,
    }),
    columnHelper.accessor('name', {
        id: 'name',
        header: 'Project Name',
        size: 250,
        cell: ({ row }) => <div className='truncate font-medium'>{row.getValue('name')}</div>,
    }),
    columnHelper.accessor('description', {
        id: 'description',
        header: 'Description',
        size: 350,
        cell: ({ row }) => <div className='truncate'>{row.getValue('description')}</div>,
    }),
    columnHelper.accessor('techStack', {
        id: 'techStack',
        header: 'Tech Stack',
        size: 300,
        cell: ({ row }) => {
            const stack = row.getValue('techStack') as string[];
            return (
                <div className='flex gap-1 flex-wrap'>
                    {stack.slice(0, 3).map((tech, i) => (
                        <span key={i} className='text-xs bg-blue-100 dark:bg-blue-900 px-2 py-0.5 rounded'>
                            {tech}
                        </span>
                    ))}
                    {stack.length > 3 && (
                        <span className='text-xs text-muted-foreground'>+{stack.length - 3}</span>
                    )}
                </div>
            );
        },
    }),
    columnHelper.accessor('category', {
        id: 'category',
        header: 'Category',
        size: 180,
        cell: ({ row }) => <div className='truncate'>{row.getValue('category')}</div>,
    }),
    columnHelper.accessor('status', {
        id: 'status',
        header: 'Status',
        size: 150,
        cell: ({ row }) => {
            const status = row.getValue('status') as string;
            const colors = {
                completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
                'in-progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
                archived: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
            };
            return (
                <span className={`px-2 py-1 rounded text-xs font-medium ${colors[status as keyof typeof colors]}`}>
                    {status}
                </span>
            );
        },
    }),
    columnHelper.accessor('featured', {
        id: 'featured',
        header: 'Featured',
        size: 120,
        cell: ({ row }) => (
            <div className='truncate'>{row.getValue('featured') ? '⭐ Yes' : 'No'}</div>
        ),
    }),
    columnHelper.accessor('startDate', {
        id: 'startDate',
        header: 'Start Date',
        size: 150,
        cell: ({ row }) => <div className='truncate'>{row.getValue('startDate')}</div>,
    }),
    columnHelper.display({
        id: 'actions',
        header: 'Actions',
        enableHiding: false,
        enableResizing: false,
        enableOrdering: false,
        size: 130,
        cell: ({ row }) => {
            const project = row.original;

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
                        <ProjectsMutateDrawer
                            project={project}
                            trigger={
                                <DropdownMenuItem onSelect={e => e.preventDefault()}>
                                    Edit
                                </DropdownMenuItem>
                            }
                        />
                        <DropdownMenuSeparator />
                        <ProjectDeleteDialog
                            project={project}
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

const defaultColumnOrder = projectsColumns.map(column => column.id).filter(id => id !== undefined);

function Projects() {
    const tableState = useTableState({
        tableKey: 'projects',
        defaultColumnOrder,
    });

    const projectsQuery = useQuery(projectsQueryOptions());

    const tableData = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data]);

    const table = useReactTable({
        data: tableData,
        columns: projectsColumns,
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
                    columnCount={projectsColumns.length}
                    columnOrder={tableState.columnOrder}
                    setColumnOrder={tableState.setColumnOrder}
                >
                    <DataGridToolbar>
                        <DataGridTitle>Projects</DataGridTitle>
                        <div className='flex gap-2'>
                            <DataGridColumnVisibility />
                            <ProjectsMutateDrawer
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
