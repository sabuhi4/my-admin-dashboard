import { z } from 'zod';
import type {
    ColumnOrderState,
    ColumnPinningState,
    ColumnSizingState,
    SortingState,
    VisibilityState,
} from '@tanstack/react-table';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

const TableKey = z.enum(['projects', 'skills', 'blog-posts']);

export type TableKey = z.infer<typeof TableKey>;

const TableState = z.object({
    columnSorting: z
        .array(
            z.object({
                id: z.string(),
                desc: z.boolean(),
            })
        )
        .catch([]),
    columnOrder: z.array(z.string()).catch([]),
    columnSizing: z.record(z.string(), z.number()).catch({}),
    columnPinning: z
        .object({
            left: z.array(z.string()).optional(),
            right: z.array(z.string()).optional(),
        })
        .catch({ left: [], right: [] }),
    columnVisibility: z.record(z.string(), z.boolean()).catch({}),
}) satisfies z.ZodType<{
    columnSorting: SortingState;
    columnOrder: ColumnOrderState;
    columnSizing: ColumnSizingState;
    columnPinning: ColumnPinningState;
    columnVisibility: VisibilityState;
}>;

export type TableState = z.infer<typeof TableState>;

const TablesState = z
    .object({
        tables: z.record(z.string(), TableState).catch({}),
    })
    .catch({ tables: {} });

type TablesState = z.infer<typeof TablesState>;

type TablesActions = {
    setTableState: (tableKey: TableKey, tableState: Partial<TableState>) => void;
};

type TablesStore = TablesState & {
    actions: TablesActions;
};

const defaultTableState = TableState.parse({});

const initialState = {
    tables: {},
} satisfies TablesState;

export const useTablesStore = create<TablesStore>()(
    persist(
        immer(set => ({
            ...initialState,
            actions: {
                setTableState: (tableKey, tableState) => {
                    set(state => {
                        state.tables[tableKey] = {
                            ...(state.tables[tableKey] ?? defaultTableState),
                            ...tableState,
                        };
                    });
                },
            },
        })),
        {
            name: 'tables-store',
            partialize: state => ({
                tables: state.tables,
            }),
            merge: (persistedState, currentState) => {
                try {
                    const persistedTablesState = TablesState.parse(persistedState);

                    return {
                        ...currentState,
                        ...persistedTablesState,
                    };
                } catch (error) {
                    console.error(error, persistedState);

                    return currentState;
                }
            },
        }
    )
);

export const useTablesStoreActions = () => useTablesStore(state => state.actions);
export const useTable = (tableKey: TableKey) =>
    useTablesStore(state => state.tables[tableKey] ?? defaultTableState);
