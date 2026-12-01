import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

type WasteCategory = {
    id: number;
    code: string;
    name: string;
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

type Props = {
    categories: PaginatedCategories;
    filters: { search: string };
};

type FlashProps = {
    flash: { success?: string | null; error?: string | null };
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Waste categories', href: route('waste-categories.index') },
];

export default function Index({ categories, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const { flash } = usePage<FlashProps>().props;

    function submitSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(route('waste-categories.index'), { search }, {
            preserveState: true,
            replace: true,
        });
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
                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage hazard classes and processing rates.
                        </p>
                    </div>
                    <Link
                        href={route('waste-categories.create')}
                        className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
                    >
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
                <form onSubmit={submitSearch} className="flex flex-wrap gap-2">
                    <input
                        type="search"
                        aria-label="Search waste categories"
                        placeholder="Search code, name, or hazard class"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        className="w-full max-w-md rounded-md border bg-background px-3 py-2"
                    />
                    <button type="submit" className="rounded-md border px-4 py-2">
                        Search
                    </button>
                </form>
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="p-3">Code</th>
                                <th className="p-3">Category</th>
                                <th className="p-3">Hazard class</th>
                                <th className="p-3">Processing fee per kg</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.data.map((category) => (
                                <tr key={category.id} className="border-b last:border-0">
                                    <td className="p-3">{category.code}</td>
                                    <td className="p-3">{category.name}</td>
                                    <td className="p-3">{category.hazard_class}</td>
                                    <td className="p-3">{category.fee_per_kg}</td>
                                    <td className="p-3">{category.is_active ? 'Active' : 'Inactive'}</td>
                                    <td className="p-3">
                                        <div className="flex justify-end gap-3">
                                            <Link href={route('waste-categories.show', category.id)} className="text-primary hover:underline">
                                                View
                                            </Link>
                                            <Link href={route('waste-categories.edit', category.id)} className="text-primary hover:underline">
                                                Edit
                                            </Link>
                                            <button type="button" onClick={() => deleteCategory(category.id)} className="text-destructive hover:underline">
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {categories.data.length === 0 && (
                                <tr>
                                    <td className="p-3 text-muted-foreground" colSpan={6}>
                                        No waste categories found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <nav aria-label="Pagination" className="flex flex-wrap gap-2">
                    {categories.links.map((link, index) => (
                        <Link
                            key={`${link.label}-${index}`}
                            href={link.url ?? '#'}
                            preserveScroll
                            className={`rounded border px-3 py-1 ${link.active ? 'bg-muted font-semibold' : ''} ${!link.url ? 'pointer-events-none opacity-50' : ''}`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </nav>
                <Link href={route('dashboard')} className="text-sm text-primary hover:underline">
                    Back to dashboard
                </Link>
            </main>
        </AppLayout>
    );
}
