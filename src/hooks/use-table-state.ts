import { useMemo } from 'react';
import type {
    ColumnOrderState,
    ColumnPinningState,
    ColumnSizingState,
    SortingState,
    Updater,
    VisibilityState,
} from '@tanstack/react-table';
import { type TableKey, useTable, useTablesStoreActions } from '@/stores/tables-store.ts';

type UseTableStateProps = {
    tableKey: TableKey;
    defaultColumnOrder: ColumnOrderState;
    defaultColumnSorting?: SortingState;
};

export function useTableState({
    tableKey,
    defaultColumnOrder,
    defaultColumnSorting,
}: UseTableStateProps): {
    columnSorting: SortingState;
    columnOrder: ColumnOrderState;
    columnSizing: ColumnSizingState;
    columnPinning: ColumnPinningState;
    columnVisibility: VisibilityState;
    setSorting: (sortingState: Updater<SortingState>) => void;
    setColumnOrder: (columnOrderState: Updater<ColumnOrderState>) => void;
    setColumnSizing: (columnSizingState: Updater<ColumnSizingState>) => void;
    setColumnPinning: (columnPinningState: Updater<ColumnPinningState>) => void;
    setColumnVisibility: (columnPinningState: Updater<VisibilityState>) => void;
} {
    const tableState = useTable(tableKey);
    const tablesStoreActions = useTablesStoreActions();

    const columnOrder = useMemo(() => {
        const defaultColumnOrderSet = new Set(defaultColumnOrder);
        const persistedColumnOrderSet = new Set(tableState.columnOrder);

        return [
            ...defaultColumnOrderSet.difference(persistedColumnOrderSet),
            ...persistedColumnOrderSet.intersection(defaultColumnOrderSet),
        ];
    }, [tableState.columnOrder, defaultColumnOrder]);

    const columnSorting = useMemo(() => {
        const persistedColumnSorting = tableState.columnSorting.filter(column =>
            columnOrder.includes(column.id)
        );

        return persistedColumnSorting.length
            ? persistedColumnSorting
            : (defaultColumnSorting ?? []);
    }, [tableState.columnSorting, defaultColumnSorting, columnOrder]);

    function setSorting(sortingState: Updater<SortingState>) {
        tablesStoreActions.setTableState(tableKey, {
            columnSorting:
                typeof sortingState === 'function' ? sortingState(columnSorting) : sortingState,
        });
    }

    function setColumnOrder(columnOrderState: Updater<ColumnOrderState>) {
        tablesStoreActions.setTableState(tableKey, {
            columnOrder:
                typeof columnOrderState === 'function'
                    ? columnOrderState(columnOrder)
                    : columnOrderState,
        });
    }

    function setColumnSizing(columnSizingState: Updater<ColumnSizingState>) {
        tablesStoreActions.setTableState(tableKey, {
            columnSizing:
                typeof columnSizingState === 'function'
                    ? columnSizingState(tableState.columnSizing)
                    : columnSizingState,
        });
    }

    function setColumnPinning(columnPinningState: Updater<ColumnPinningState>) {
        tablesStoreActions.setTableState(tableKey, {
            columnPinning:
                typeof columnPinningState === 'function'
                    ? columnPinningState(tableState.columnPinning)
                    : columnPinningState,
        });
    }

    function setColumnVisibility(visibilityState: Updater<VisibilityState>) {
        tablesStoreActions.setTableState(tableKey, {
            columnVisibility:
                typeof visibilityState === 'function'
                    ? visibilityState(tableState.columnVisibility)
                    : visibilityState,
        });
    }

    return {
        columnSorting: columnSorting,
        columnOrder: columnOrder,
        columnSizing: tableState.columnSizing,
        columnPinning: tableState.columnPinning,
        columnVisibility: tableState.columnVisibility,
        setSorting,
        setColumnOrder,
        setColumnSizing,
        setColumnPinning,
        setColumnVisibility,
    };
}
