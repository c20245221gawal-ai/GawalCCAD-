import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

type WasteCategory = {
    id: number;
    code: string;
    name: string;
    description: string | null;
    hazard_class: string;
    fee_per_kg: string;
    is_active: boolean;
    disposal_manifests_count: number;
};

type PaginatedCategories = {
    data: WasteCategory[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
};

type Filters = {
    search: string;
    hazard_class: string;
    status: string;
    sort: string;
    direction: 'asc' | 'desc';
};

type Props = {
    categories: PaginatedCategories;
    hazardClasses: string[];
    filters: Filters;
};

type FlashProps = {
    flash: { success?: string | null; error?: string | null };
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Waste categories', href: route('waste-categories.index') }];

const sortableColumns = [
    { key: 'code', label: 'Category code' },
    { key: 'name', label: 'Category name' },
    { key: 'hazard_class', label: 'Hazard class' },
    { key: 'fee_per_kg', label: 'Fee per kg' },
];

function formatFee(value: string): string {
    return `₱${Number(value).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

export default function Index({ categories, hazardClasses, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [hazardClass, setHazardClass] = useState(filters.hazard_class);
    const [status, setStatus] = useState(filters.status);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const { flash } = usePage<FlashProps>().props;

    function submitFilters(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(
            route('waste-categories.index'),
            {
                search,
                hazard_class: hazardClass,
                status,
                sort: filters.sort,
                direction: filters.direction,
            },
            { preserveState: true, replace: true },
        );
    }

    function sortBy(column: string) {
        const direction = filters.sort === column && filters.direction === 'asc' ? 'desc' : 'asc';
        router.get(
            route('waste-categories.index'),
            {
                search,
                hazard_class: hazardClass,
                status,
                sort: column,
                direction,
            },
            { preserveState: true, replace: true },
        );
    }

    function deleteCategory(id: number) {
        if (!window.confirm('Are you sure you want to delete this waste category?')) {
            return;
        }

        setDeleteError(null);
        router.delete(route('waste-categories.destroy', id), {
            preserveScroll: true,
            onError: (errors) => {
                setDeleteError(errors.category ?? 'The category could not be deleted.');
            },
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Waste categories" />
            <main className="flex flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">Waste categories</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Manage category classifications and processing rates.</p>
                    </div>
                    <Link href={route('waste-categories.create')} className="bg-primary text-primary-foreground rounded-md px-4 py-2">
                        Add category
                    </Link>
                </div>

                {flash.success && (
                    <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-800">
                        {flash.success}
                    </p>
                )}
                {flash.error && (
                    <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
                        {flash.error}
                    </p>
                )}
                {deleteError && (
                    <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
                        {deleteError}
                    </p>
                )}

                <form onSubmit={submitFilters} className="bg-card flex flex-wrap items-end gap-3 rounded-lg border p-4">
                    <label className="grid flex-1 gap-1">
                        <span className="text-sm font-medium">Search</span>
                        <input
                            type="search"
                            aria-label="Search waste categories"
                            placeholder="Search category code or name"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            className="bg-background min-w-52 rounded-md border px-3 py-2"
                        />
                    </label>
                    <label className="grid gap-1">
                        <span className="text-sm font-medium">Hazard class</span>
                        <select
                            aria-label="Filter by hazard class"
                            value={hazardClass}
                            onChange={(event) => setHazardClass(event.target.value)}
                            className="bg-background rounded-md border px-3 py-2"
                        >
                            <option value="">All hazard classes</option>
                            {hazardClasses.map((value) => (
                                <option key={value} value={value}>
                                    {value}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="grid gap-1">
                        <span className="text-sm font-medium">Status</span>
                        <select
                            aria-label="Filter by category status"
                            value={status}
                            onChange={(event) => setStatus(event.target.value)}
                            className="bg-background rounded-md border px-3 py-2"
                        >
                            <option value="">All statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </label>
                    <button type="submit" className="rounded-md border px-4 py-2">
                        Apply filters
                    </button>
                </form>

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full min-w-[1050px] text-left text-sm">
                        <thead className="bg-muted/50 border-b">
                            <tr>
                                {sortableColumns.map(({ key, label }) => (
                                    <th key={key} className="p-3">
                                        <button type="button" onClick={() => sortBy(key)} className="hover:text-primary font-semibold">
                                            {label}
                                            {filters.sort === key ? (filters.direction === 'asc' ? ' ↑' : ' ↓') : ''}
                                        </button>
                                    </th>
                                ))}
                                <th className="p-3">Description</th>
                                <th className="p-3">Manifest usage</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.data.map((category) => (
                                <tr key={category.id} className="border-b last:border-0">
                                    <td className="p-3 font-medium">{category.code}</td>
                                    <td className="p-3">{category.name}</td>
                                    <td className="p-3">{category.hazard_class}</td>
                                    <td className="p-3 whitespace-nowrap">{formatFee(category.fee_per_kg)}</td>
                                    <td className="max-w-sm p-3">
                                        <span className="line-clamp-2">{category.description || '—'}</span>
                                    </td>
                                    <td className="p-3">{category.disposal_manifests_count}</td>
                                    <td className="p-3">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                                category.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
                                            }`}
                                        >
                                            {category.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        <div className="flex justify-end gap-3">
                                            <Link href={route('waste-categories.show', category.id)} className="text-primary hover:underline">
                                                View
                                            </Link>
                                            <Link href={route('waste-categories.edit', category.id)} className="text-primary hover:underline">
                                                Edit
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => deleteCategory(category.id)}
                                                className="text-destructive hover:underline"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {categories.data.length === 0 && (
                                <tr>
                                    <td className="text-muted-foreground p-6 text-center" colSpan={8}>
                                        No waste categories found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-muted-foreground text-sm">
                        {categories.total} {categories.total === 1 ? 'category' : 'categories'}
                    </p>
                    <nav aria-label="Pagination" className="flex flex-wrap gap-2">
                        {categories.links.map((link, index) => (
                            <Link
                                key={`${link.label}-${index}`}
                                href={link.url ?? '#'}
                                preserveScroll
                                className={`rounded border px-3 py-1 ${
                                    link.active ? 'bg-muted font-semibold' : ''
                                } ${!link.url ? 'pointer-events-none opacity-50' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </nav>
                </div>
                <Link href={route('dashboard')} className="text-primary text-sm hover:underline">
                    Back to dashboard
                </Link>
            </main>
        </AppLayout>
    );
}
