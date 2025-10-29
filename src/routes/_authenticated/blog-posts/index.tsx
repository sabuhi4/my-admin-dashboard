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
import { blogPostsQueryOptions } from '@/lib/api/queries.ts';
import { type BlogPostDto } from '@/lib/api/schemas.ts';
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
import { BlogPostDeleteDialog } from './-components/blog-post-delete-dialog';
import { BlogPostsMutateDrawer } from './-components/blog-posts-mutate-drawer';

const STATIC_SKILL_ID = '22222222-1111-1111-1111-444444444444';

export const Route = createFileRoute('/_authenticated/blog-posts/')({
    loader: ({ context: { queryClient } }) => {
        return queryClient.ensureQueryData(blogPostsQueryOptions({ skillId: STATIC_SKILL_ID }));
    },
    component: BlogPosts,
});

const columnHelper = createColumnHelper<BlogPostDto>();

const blogPostsColumns = [
    columnHelper.accessor('id', {
        id: 'id',
        header: 'ID',
        size: 280,
        cell: ({ row }) => <div className={'truncate'}>{row.getValue('id')}</div>,
    }),
    columnHelper.accessor('skillId', {
        id: 'skillId',
        header: 'Skill ID',
        size: 280,
        cell: ({ row }) => <div className={'truncate'}>{row.getValue('skillId')}</div>,
    }),
    columnHelper.accessor('title', {
        id: 'title',
        header: 'Title',
        size: 300,
        cell: ({ row }) => <div className='truncate font-medium'>{row.getValue('title')}</div>,
    }),
    columnHelper.accessor('slug', {
        id: 'slug',
        header: 'Slug',
        size: 250,
        cell: ({ row }) => (
            <div className='truncate text-sm text-muted-foreground'>{row.getValue('slug')}</div>
        ),
    }),
    columnHelper.accessor('excerpt', {
        id: 'excerpt',
        header: 'Excerpt',
        size: 350,
        cell: ({ row }) => <div className='truncate text-sm'>{row.getValue('excerpt')}</div>,
    }),
    columnHelper.accessor('status', {
        id: 'status',
        header: 'Status',
        size: 130,
        cell: ({ row }) => {
            const status = row.getValue('status') as string;
            const colors = {
                draft: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
                published: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
            };
            return (
                <span className={`px-2 py-1 rounded text-xs font-medium ${colors[status as keyof typeof colors]}`}>
                    {status}
                </span>
            );
        },
    }),
    columnHelper.accessor('publishedDate', {
        id: 'publishedDate',
        header: 'Published Date',
        size: 150,
        cell: ({ row }) => <div className='truncate'>{row.getValue('publishedDate')}</div>,
    }),
    columnHelper.accessor('tags', {
        id: 'tags',
        header: 'Tags',
        size: 250,
        cell: ({ row }) => {
            const tags = row.getValue('tags') as string[];
            return (
                <div className='flex gap-1 flex-wrap'>
                    {tags.slice(0, 2).map((tag, i) => (
                        <span key={i} className='text-xs bg-purple-100 dark:bg-purple-900 px-2 py-0.5 rounded'>
                            #{tag}
                        </span>
                    ))}
                    {tags.length > 2 && (
                        <span className='text-xs text-muted-foreground'>+{tags.length - 2}</span>
                    )}
                </div>
            );
        },
    }),
    columnHelper.accessor('readingTime', {
        id: 'readingTime',
        header: 'Reading Time',
        size: 150,
        cell: ({ row }) => {
            const minutes = row.getValue('readingTime') as number;
            return <div className='truncate'>{minutes} min read</div>;
        },
    }),
    columnHelper.accessor('viewCount', {
        id: 'viewCount',
        header: 'Views',
        size: 120,
        cell: ({ row }) => {
            const views = row.getValue('viewCount') as number;
            return <div className='truncate'>{views.toLocaleString()}</div>;
        },
    }),
    columnHelper.display({
        id: 'actions',
        header: 'Actions',
        enableHiding: false,
        enableResizing: false,
        enableOrdering: false,
        size: 130,
        cell: ({ row }) => {
            const blogPost = row.original;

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
                        <BlogPostsMutateDrawer
                            blogPost={blogPost}
                            trigger={
                                <DropdownMenuItem onSelect={e => e.preventDefault()}>
                                    Edit
                                </DropdownMenuItem>
                            }
                        />
                        <DropdownMenuSeparator />
                        <BlogPostDeleteDialog
                            blogPost={blogPost}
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

const defaultColumnOrder = blogPostsColumns.map(column => column.id).filter(id => id !== undefined);

function BlogPosts() {
    const tableState = useTableState({
        tableKey: 'blog-posts',
        defaultColumnOrder,
    });

    const blogPostsQuery = useQuery(blogPostsQueryOptions({ skillId: STATIC_SKILL_ID }));

    const tableData = useMemo(() => blogPostsQuery.data ?? [], [blogPostsQuery.data]);

    const table = useReactTable({
        data: tableData,
        columns: blogPostsColumns,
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
                    columnCount={blogPostsColumns.length}
                    columnOrder={tableState.columnOrder}
                    setColumnOrder={tableState.setColumnOrder}
                >
                    <DataGridToolbar>
                        <DataGridTitle>Blog Posts</DataGridTitle>
                        <div className='flex gap-2'>
                            <DataGridColumnVisibility />
                            <BlogPostsMutateDrawer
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
