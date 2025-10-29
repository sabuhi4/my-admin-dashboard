import { useId, type CSSProperties, type ReactNode, createContext, useContext } from 'react';
import {
    type Cell,
    Column,
    ColumnOrderState,
    flexRender,
    Header,
    type RowData,
    type Table as TableType,
    Updater,
} from '@tanstack/react-table';
import {
    closestCenter,
    DndContext,
    type DragEndEvent,
    KeyboardSensor,
    MouseSensor,
    TouchSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { restrictToHorizontalAxis } from '@dnd-kit/modifiers';
import {
    arrayMove,
    horizontalListSortingStrategy,
    SortableContext,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
    IconArrowBarToLeft,
    IconArrowBarToRight,
    IconArrowDown,
    IconArrowLeft,
    IconArrowRight,
    IconArrowsSort,
    IconArrowUp,
    IconColumns3,
    IconDots,
    IconEyeOff,
    IconPinnedOff,
} from '@tabler/icons-react';
import { cn } from '@/lib/utils.ts';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table.tsx';
import { Button } from './button';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from './dropdown-menu';

declare module '@tanstack/react-table' {
    interface ColumnDefBase<TData extends RowData, TValue = unknown> {
        /**
         * Enable or disable column ordering for this column.
         * @default true
         */
        enableOrdering?: boolean;
    }
}

type DataGridContextProps = {
    table: TableType<RowData>;
    orderedColumns: Column<RowData>[];
    columnOrder: ColumnOrderState;
    setColumnOrder: (columnOrderState: Updater<ColumnOrderState>) => void;
    columnCount: number;
};

const DataGridContext = createContext<DataGridContextProps | null>(null);

function useDataGrid() {
    const dataGridContext = useContext(DataGridContext);

    if (!dataGridContext) {
        throw new Error('useDataGrid should be used within <DataGridContext.Provider>');
    }

    return dataGridContext;
}

type DataGridProps<TData> = {
    table: TableType<TData>;
    columnOrder: ColumnOrderState;
    setColumnOrder: (columnOrderState: Updater<ColumnOrderState>) => void;
    columnCount: number;
    children: ReactNode;
};

export function DataGrid<TData>({
    table,
    columnOrder,
    setColumnOrder,
    columnCount,
    children,
}: DataGridProps<TData>) {
    const orderedColumns = table
        .getAllLeafColumns()
        .filter(column => column.getCanHide())
        .sort((a, b) => {
            const aIndex = table.getState().columnOrder.indexOf(a.id);
            const bIndex = table.getState().columnOrder.indexOf(b.id);
            return aIndex - bIndex;
        });

    return (
        <DataGridContext.Provider
            value={{
                table: table as TableType<unknown>,
                orderedColumns: orderedColumns as Column<unknown>[],
                columnOrder,
                setColumnOrder,
                columnCount,
            }}
        >
            {children}
        </DataGridContext.Provider>
    );
}

export function DataGridToolbar({ children }: { children: ReactNode }) {
    return (
        <div className='mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5'>
            {children}
        </div>
    );
}

export function DataGridTitle({ children }: { children: ReactNode }) {
    return <h2 className='text-2xl font-bold tracking-tight'>{children}</h2>;
}

export function DataGridColumnVisibility() {
    const { orderedColumns } = useDataGrid();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant='outline' size='sm' className='h-9'>
                    <IconColumns3 className='mr-2 size-4' />
                    Columns
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-[200px]'>
                <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {orderedColumns.map(column => {
                    return (
                        <DropdownMenuCheckboxItem
                            key={column.id}
                            checked={column.getIsVisible()}
                            onCheckedChange={value => column.toggleVisibility(value)}
                            onSelect={e => e.preventDefault()}
                        >
                            {typeof column.columnDef.header === 'string'
                                ? column.columnDef.header
                                : column.id}
                        </DropdownMenuCheckboxItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export function DataGridTable() {
    const { table, columnOrder, setColumnOrder, columnCount } = useDataGrid();

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (active && over && active.id !== over.id) {
            setColumnOrder(columnOrder => {
                const oldIndex = columnOrder.indexOf(active.id as string);
                const newIndex = columnOrder.indexOf(over.id as string);
                return arrayMove(columnOrder, oldIndex, newIndex);
            });
        }
    }

    const sensors = useSensors(
        useSensor(MouseSensor, {}),
        useSensor(TouchSensor, {}),
        useSensor(KeyboardSensor, {})
    );

    const unpinnedColumns = columnOrder.filter(colId => {
        const col = table.getColumn(colId);
        const pinned = col?.getIsPinned();
        return !pinned;
    });

    return (
        <div className='rounded-md border'>
            <DndContext
                id={useId()}
                collisionDetection={closestCenter}
                modifiers={[restrictToHorizontalAxis]}
                onDragEnd={handleDragEnd}
                sensors={sensors}
            >
                <Table
                    className='[&_td]:border-border [&_th]:border-border table-fixed border-separate border-spacing-0 [&_tbody_tr:not(:last-child)_td]:border-b [&_th]:border-b'
                    style={{
                        width: '100%',
                        minWidth: table.getTotalSize(),
                    }}
                >
                    <TableHeader>
                        {table.getHeaderGroups().map(headerGroup => (
                            <TableRow key={headerGroup.id} className='bg-accent/40 border-0'>
                                {headerGroup.headers.map(header => {
                                    return (
                                        <SortableContext
                                            key={header.id}
                                            items={unpinnedColumns}
                                            strategy={horizontalListSortingStrategy}
                                        >
                                            <DataGridHead
                                                header={header}
                                                columnOrder={columnOrder}
                                                setColumnOrder={setColumnOrder}
                                            />
                                        </SortableContext>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map(row => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && 'selected'}
                                    className='border-0'
                                >
                                    {row.getVisibleCells().map(cell => {
                                        return (
                                            <SortableContext
                                                key={cell.id}
                                                items={unpinnedColumns}
                                                strategy={horizontalListSortingStrategy}
                                            >
                                                <DataGridCell cell={cell} />
                                            </SortableContext>
                                        );
                                    })}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow className='border-0'>
                                <TableCell colSpan={columnCount} className='h-24 text-center'>
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </DndContext>
        </div>
    );
}

type DataGridHeadProps<TData> = {
    header: Header<TData, unknown>;
    columnOrder: ColumnOrderState;
    setColumnOrder: (columnOrderState: Updater<ColumnOrderState>) => void;
};

export function DataGridHead<TData>({
    header,
    columnOrder,
    setColumnOrder,
}: DataGridHeadProps<TData>) {
    const { column } = header;

    const { attributes, isDragging, listeners, setNodeRef, transform, transition } = useSortable({
        id: column.id,
    });

    const isPinned = column.getIsPinned();
    const isLastLeftPinned = isPinned === 'left' && column.getIsLastColumn('left');
    const isFirstRightPinned = isPinned === 'right' && column.getIsFirstColumn('right');
    const isOrderingEnabled = column.columnDef.enableOrdering ?? true;
    const columnName =
        typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id;

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        position: isPinned ? 'sticky' : 'relative',
        left: isPinned === 'left' ? `${column.getStart('left')}px` : undefined,
        right: isPinned === 'right' ? `${column.getAfter('right')}px` : undefined,
        width: column.getSize(),
        opacity: isDragging ? 0.8 : 1,
        zIndex: isPinned || isDragging ? 1 : 0,
    } satisfies CSSProperties;

    return (
        <TableHead
            ref={setNodeRef}
            className={cn(
                'relative h-10 select-none truncate whitespace-nowrap px-0 pl-2 [&:not([data-pinned]):has(+[data-pinned])_div.cursor-col-resize:last-child]:opacity-0 last:[&>.cursor-col-resize]:opacity-0 [&[data-last-col=left]_div.cursor-col-resize:last-child]:opacity-0 [&[data-pinned=right]:last-child_div.cursor-col-resize:last-child]:opacity-0',
                typeof isPinned === 'string' && 'bg-accent/40 backdrop-blur-xs',
                typeof isPinned === 'string' &&
                    (isLastLeftPinned || isFirstRightPinned) &&
                    'border-border',
                isPinned === 'left' && isLastLeftPinned && 'border-r',
                isPinned === 'right' && isFirstRightPinned && 'border-l',
                isOrderingEnabled && !isPinned && 'cursor-move'
            )}
            colSpan={header.colSpan}
            style={style}
            data-pinned={isPinned || undefined}
            data-last-col={isLastLeftPinned ? 'left' : isFirstRightPinned ? 'right' : undefined}
            {...(isOrderingEnabled && !isPinned ? { ...attributes, ...listeners } : {})}
        >
            <div className={'flex h-full items-center justify-between gap-2'}>
                <span className='grow truncate'>
                    {!header.isPlaceholder
                        ? flexRender(column.columnDef.header, header.getContext())
                        : null}
                </span>
                <div
                    className={'flex h-full cursor-default items-center pr-2'}
                    onMouseDown={e => e.stopPropagation()}
                    onKeyDown={e => e.stopPropagation()}
                    onTouchStart={e => e.stopPropagation()}
                >
                    {!header.isPlaceholder && column.getCanSort() ? (
                        <Button
                            size='icon'
                            variant='ghost'
                            className='size-7'
                            onMouseDown={e => e.stopPropagation()}
                            onKeyDown={e => e.stopPropagation()}
                            onTouchStart={e => e.stopPropagation()}
                            onClick={() => {
                                const currentSort = column.getIsSorted();

                                if (currentSort === 'asc') {
                                    column.toggleSorting(true);
                                } else if (currentSort === 'desc') {
                                    column.clearSorting();
                                } else {
                                    column.toggleSorting(false);
                                }
                            }}
                            title={`Sort ${columnName} column`}
                        >
                            {column.getIsSorted() === 'asc' ? (
                                <IconArrowUp className='text-primary size-4' />
                            ) : column.getIsSorted() === 'desc' ? (
                                <IconArrowDown className='text-primary size-4' />
                            ) : (
                                <IconArrowsSort className='size-4 opacity-60' />
                            )}
                        </Button>
                    ) : null}
                    {!header.isPlaceholder &&
                        column.getCanPin() &&
                        (column.getIsPinned() ? (
                            <Button
                                size='icon'
                                variant='ghost'
                                className='size-7'
                                onClick={() => column.pin(false)}
                                title={`Unpin ${columnName} column`}
                            >
                                <IconPinnedOff className='size-4 opacity-60' />
                            </Button>
                        ) : (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        size='icon'
                                        variant='ghost'
                                        className='size-7'
                                        title={`Column options for ${columnName}`}
                                    >
                                        <IconDots className='size-4 opacity-60' />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align='end' className='w-[200px]'>
                                    {column.getCanHide() ? (
                                        <>
                                            <DropdownMenuItem
                                                onClick={() => column.toggleVisibility(false)}
                                            >
                                                <IconEyeOff className='size-4 opacity-60' />
                                                Hide column
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                        </>
                                    ) : null}
                                    <DropdownMenuItem onClick={() => column.pin('left')}>
                                        <IconArrowBarToLeft className='size-4 opacity-60' />
                                        Pin to left
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => column.pin('right')}>
                                        <IconArrowBarToRight className='size-4 opacity-60' />
                                        Pin to right
                                    </DropdownMenuItem>
                                    {column.getCanSort() ? (
                                        <>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                onClick={() => column.toggleSorting(false)}
                                            >
                                                <IconArrowUp className='size-4 opacity-60' />
                                                Sort ascending
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => column.toggleSorting(true)}
                                            >
                                                <IconArrowDown className='size-4 opacity-60' />
                                                Sort descending
                                            </DropdownMenuItem>
                                            {column.getIsSorted() ? (
                                                <DropdownMenuItem
                                                    onClick={() => column.clearSorting()}
                                                >
                                                    <IconArrowsSort className='size-4 opacity-60' />
                                                    Clear sorting
                                                </DropdownMenuItem>
                                            ) : null}
                                        </>
                                    ) : null}
                                    {isOrderingEnabled ? (
                                        <>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                onClick={() => {
                                                    const currentIndex = columnOrder.indexOf(
                                                        column.id
                                                    );
                                                    if (currentIndex > 0) {
                                                        setColumnOrder(order =>
                                                            arrayMove(
                                                                order,
                                                                currentIndex,
                                                                currentIndex - 1
                                                            )
                                                        );
                                                    }
                                                }}
                                                disabled={columnOrder.indexOf(column.id) === 0}
                                            >
                                                <IconArrowLeft className='size-4 opacity-60' />
                                                Move to left
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => {
                                                    const currentIndex = columnOrder.indexOf(
                                                        column.id
                                                    );
                                                    if (currentIndex < columnOrder.length - 1) {
                                                        setColumnOrder(order =>
                                                            arrayMove(
                                                                order,
                                                                currentIndex,
                                                                currentIndex + 1
                                                            )
                                                        );
                                                    }
                                                }}
                                                disabled={
                                                    columnOrder.indexOf(column.id) ===
                                                    columnOrder.length - 1
                                                }
                                            >
                                                <IconArrowRight className='size-4 opacity-60' />
                                                Move to right
                                            </DropdownMenuItem>
                                        </>
                                    ) : null}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ))}
                    {column.getCanResize() ? (
                        <div
                            onDoubleClick={() => column.resetSize()}
                            onMouseDown={header.getResizeHandler()}
                            onTouchStart={header.getResizeHandler()}
                            className='hover:after:bg-border after:bg-border/50 absolute right-0 top-0 z-10 h-full w-1.5 cursor-col-resize touch-none select-none pl-1 after:absolute after:right-0 after:top-0 after:h-full after:w-0.5 after:transition-colors'
                        />
                    ) : null}
                </div>
            </div>
        </TableHead>
    );
}

export function DataGridCell<TData>({ cell }: { cell: Cell<TData, unknown> }) {
    const { column } = cell;

    const { isDragging, setNodeRef, transform, transition } = useSortable({
        id: column.id,
    });

    const isPinned = column.getIsPinned();
    const isLastLeftPinned = isPinned === 'left' && column.getIsLastColumn('left');
    const isFirstRightPinned = isPinned === 'right' && column.getIsFirstColumn('right');

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        position: isPinned ? 'sticky' : 'relative',
        left: isPinned === 'left' ? `${column.getStart('left')}px` : undefined,
        right: isPinned === 'right' ? `${column.getAfter('right')}px` : undefined,
        width: column.getSize(),
        opacity: isDragging ? 0.8 : 1,
        zIndex: isPinned || isDragging ? 1 : 0,
    } satisfies CSSProperties;

    return (
        <TableCell
            ref={setNodeRef}
            style={style}
            className={cn(
                'truncate',
                typeof isPinned === 'string' && 'bg-background/95 backdrop-blur-xs',
                typeof isPinned === 'string' &&
                    (isLastLeftPinned || isFirstRightPinned) &&
                    'border-border',
                isPinned === 'left' && isLastLeftPinned && 'border-r',
                isPinned === 'right' && isFirstRightPinned && 'border-l'
            )}
        >
            {flexRender(column.columnDef.cell, cell.getContext())}
        </TableCell>
    );
}
