import { useState } from 'react';
import { IconFilter, IconPlus, IconX } from '@tabler/icons-react';
import { Button } from './button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from './dropdown-menu';
import { Input } from './input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';

export type FilterOperator =
    | 'equals'
    | 'contains'
    | 'startsWith'
    | 'endsWith'
    | 'gt'
    | 'gte'
    | 'lt'
    | 'lte'
    | 'between'
    | 'includes';

export interface FilterConfig {
    id: string;
    field: string;
    operator: FilterOperator;
    value: string | number | [number, number];
    label?: string;
}

export interface FilterColumn {
    id: string;
    label: string;
    type?: 'text' | 'number' | 'date';
}

interface DataGridFiltersProps {
    filters: FilterConfig[];
    columns: FilterColumn[];
    onChange: (filters: FilterConfig[]) => void;
}

const operatorLabels: Record<FilterOperator, string> = {
    equals: 'exactly',
    contains: 'contains',
    startsWith: 'starts with',
    endsWith: 'ends with',
    gt: 'more than >',
    gte: 'more than or exactly >=',
    lt: 'less than <',
    lte: 'less than or exactly <=',
    between: 'between ()',
    includes: 'includes',
};

const numberOperators: FilterOperator[] = ['equals', 'gt', 'gte', 'lt', 'lte', 'between'];
const textOperators: FilterOperator[] = [
    'equals',
    'contains',
    'startsWith',
    'endsWith',
    'includes',
];

export function DataGridFilters({ filters, columns, onChange }: DataGridFiltersProps) {
    const [isAddingFilter, setIsAddingFilter] = useState(false);

    const removeFilter = (filterId: string) => {
        onChange(filters.filter(f => f.id !== filterId));
    };

    const addFilter = (filter: FilterConfig) => {
        // Remove any existing filters for the same field before adding the new one
        const newFilters = filters.filter(f => f.field !== filter.field);
        onChange([...newFilters, filter]);
        setIsAddingFilter(false);
    };

    return (
        <div className='flex flex-wrap items-center gap-2'>
            <IconFilter className='text-muted-foreground size-4' />
            {filters.map(filter => (
                <FilterChip
                    key={filter.id}
                    filter={filter}
                    columns={columns}
                    onRemove={() => removeFilter(filter.id)}
                    onChange={updatedFilter => {
                        onChange(filters.map(f => (f.id === filter.id ? updatedFilter : f)));
                    }}
                />
            ))}
            <div className='flex h-[50px] items-center'>
                {isAddingFilter ? (
                    <FilterBuilder
                        columns={columns}
                        onAdd={addFilter}
                        onCancel={() => setIsAddingFilter(false)}
                    />
                ) : (
                    <Button
                        variant='ghost'
                        size='sm'
                        className='h-8 gap-1'
                        onClick={() => setIsAddingFilter(true)}
                    >
                        <IconPlus className='size-4' />
                        <span className='text-sm'>Filter</span>
                    </Button>
                )}
            </div>
        </div>
    );
}

interface FilterChipProps {
    filter: FilterConfig;
    columns: FilterColumn[];
    onRemove: () => void;
    onChange: (filter: FilterConfig) => void;
}

function FilterChip({ filter, columns, onRemove, onChange }: FilterChipProps) {
    const [isOpen, setIsOpen] = useState(false);
    const column = columns.find(c => c.id === filter.field);
    const displayValue =
        typeof filter.value === 'object' ? `${filter.value[0]}-${filter.value[1]}` : filter.value;

    return (
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <div className='bg-primary/10 text-primary flex items-center gap-1 rounded-full px-3 py-1 text-sm'>
                <DropdownMenuTrigger asChild>
                    <button className='hover:underline'>
                        {filter.label || `${column?.label || filter.field}: ${displayValue}`}
                    </button>
                </DropdownMenuTrigger>
                <button
                    onClick={e => {
                        e.stopPropagation();
                        onRemove();
                    }}
                    className='hover:bg-primary/20 rounded-full p-0.5'
                >
                    <IconX className='size-3' />
                </button>
            </div>
            <DropdownMenuContent align='start' className='w-80'>
                <FilterEditor
                    filter={filter}
                    columns={columns}
                    onChange={updatedFilter => {
                        onChange(updatedFilter);
                        setIsOpen(false);
                    }}
                />
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

interface FilterBuilderProps {
    columns: FilterColumn[];
    onAdd: (filter: FilterConfig) => void;
    onCancel: () => void;
}

function FilterBuilder({ columns, onAdd, onCancel }: FilterBuilderProps) {
    const [field, setField] = useState<string>('');
    const [operator, setOperator] = useState<FilterOperator>('equals');
    const [value, setValue] = useState<string>('');
    const [value2, setValue2] = useState<string>('');

    const selectedColumn = columns.find(c => c.id === field);
    const availableOperators = selectedColumn?.type === 'number' ? numberOperators : textOperators;

    const handleAdd = () => {
        if (!field || !value) return;

        const filterValue =
            operator === 'between' && value2
                ? [parseFloat(value), parseFloat(value2)]
                : selectedColumn?.type === 'number'
                  ? parseFloat(value)
                  : value;

        onAdd({
            id: `${field}-${Date.now()}`,
            field,
            operator,
            value: filterValue as string | number | [number, number],
        });
    };

    return (
        <div className='border-input bg-background flex items-center gap-2 rounded-md border p-2'>
            <Select value={field} onValueChange={setField}>
                <SelectTrigger className='h-8 w-32'>
                    <SelectValue placeholder='Field' />
                </SelectTrigger>
                <SelectContent>
                    {columns.map(col => (
                        <SelectItem key={col.id} value={col.id}>
                            {col.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Select
                value={operator}
                onValueChange={val => setOperator(val as FilterOperator)}
                disabled={!field}
            >
                <SelectTrigger className='h-8 w-40'>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {availableOperators.map(op => (
                        <SelectItem key={op} value={op}>
                            {operatorLabels[op]}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Input
                placeholder='value'
                value={value}
                onChange={e => setValue(e.target.value)}
                disabled={!field}
                className='h-8 w-32'
                type={selectedColumn?.type === 'number' ? 'number' : 'text'}
            />

            {operator === 'between' ? (
                <Input
                    placeholder='value 2'
                    value={value2}
                    onChange={e => setValue2(e.target.value)}
                    className='h-8 w-32'
                    type='number'
                />
            ) : null}

            <div className='flex gap-1'>
                <Button size='sm' className='h-8' onClick={handleAdd} disabled={!field || !value}>
                    Apply
                </Button>
                <Button size='sm' variant='ghost' className='h-8' onClick={onCancel}>
                    Cancel
                </Button>
            </div>
        </div>
    );
}

interface FilterEditorProps {
    filter: FilterConfig;
    columns: FilterColumn[];
    onChange: (filter: FilterConfig) => void;
}

function FilterEditor({ filter, columns, onChange }: FilterEditorProps) {
    const [operator, setOperator] = useState<FilterOperator>(filter.operator);
    const [value, setValue] = useState<string>(
        typeof filter.value === 'object' ? filter.value[0].toString() : filter.value.toString()
    );
    const [value2, setValue2] = useState<string>(
        typeof filter.value === 'object' ? filter.value[1].toString() : ''
    );

    const selectedColumn = columns.find(c => c.id === filter.field);
    const availableOperators = selectedColumn?.type === 'number' ? numberOperators : textOperators;

    const handleApply = () => {
        const filterValue =
            operator === 'between' && value2
                ? [parseFloat(value), parseFloat(value2)]
                : selectedColumn?.type === 'number'
                  ? parseFloat(value)
                  : value;

        onChange({
            ...filter,
            operator,
            value: filterValue as string | number | [number, number],
        });
    };

    return (
        <div className='space-y-3 p-3'>
            <div className='space-y-2'>
                <label className='text-sm font-medium'>
                    {selectedColumn?.label || filter.field}
                </label>
                <Select value={operator} onValueChange={val => setOperator(val as FilterOperator)}>
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {availableOperators.map(op => (
                            <SelectItem key={op} value={op}>
                                {operatorLabels[op]}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className='space-y-2'>
                <Input
                    placeholder='Enter value'
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    type={selectedColumn?.type === 'number' ? 'number' : 'text'}
                />
                {operator === 'between' ? (
                    <Input
                        placeholder='Enter second value'
                        value={value2}
                        onChange={e => setValue2(e.target.value)}
                        type='number'
                    />
                ) : null}
            </div>

            <div className='flex justify-end gap-2'>
                <Button onClick={handleApply}>Apply</Button>
            </div>
        </div>
    );
}

interface ColumnFilterProps {
    columnId: string;
    columnLabel: string;
    columnType?: 'text' | 'number' | 'date';
    currentFilter?: FilterConfig;
    onFilterChange: (filter: FilterConfig | null) => void;
}

export function ColumnFilter({
    columnId,
    columnLabel,
    columnType = 'text',
    currentFilter,
    onFilterChange,
}: ColumnFilterProps) {
    const [operator, setOperator] = useState<FilterOperator>(
        currentFilter?.operator || (columnType === 'number' ? 'gt' : 'contains')
    );
    const [value, setValue] = useState<string>(
        currentFilter
            ? typeof currentFilter.value === 'object'
                ? currentFilter.value[0].toString()
                : currentFilter.value.toString()
            : ''
    );
    const [value2, setValue2] = useState<string>(
        currentFilter && typeof currentFilter.value === 'object'
            ? currentFilter.value[1].toString()
            : ''
    );

    const availableOperators = columnType === 'number' ? numberOperators : textOperators;

    const handleApply = () => {
        if (!value) return;

        const filterValue =
            operator === 'between' && value2
                ? [parseFloat(value), parseFloat(value2)]
                : columnType === 'number'
                  ? parseFloat(value)
                  : value;

        onFilterChange({
            id: currentFilter?.id || `${columnId}-${Date.now()}`,
            field: columnId,
            operator,
            value: filterValue as string | number | [number, number],
        });
    };

    const handleClear = () => {
        setValue('');
        setValue2('');
        onFilterChange(null);
    };

    return (
        <div className='w-64 space-y-3 p-3'>
            <div className='space-y-2'>
                <label className='text-sm font-medium'>{columnLabel}</label>
                <Select value={operator} onValueChange={val => setOperator(val as FilterOperator)}>
                    <SelectTrigger className='h-9'>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {availableOperators.map(op => (
                            <SelectItem key={op} value={op}>
                                {operatorLabels[op]}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className='space-y-2'>
                <Input
                    placeholder='Enter value'
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    type={columnType === 'number' ? 'number' : 'text'}
                    className='h-9'
                />
                {operator === 'between' ? (
                    <Input
                        placeholder='Enter second value'
                        value={value2}
                        onChange={e => setValue2(e.target.value)}
                        type='number'
                        className='h-9'
                    />
                ) : null}
            </div>

            <div className='flex justify-end gap-2'>
                {currentFilter ? (
                    <Button size='sm' variant='ghost' onClick={handleClear}>
                        Clear
                    </Button>
                ) : null}
                <Button size='sm' onClick={handleApply} disabled={!value}>
                    Apply
                </Button>
            </div>
        </div>
    );
}
