import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type WasteCategory = {
    id: number;
    waste_code: string;
    category_name: string;
    hazard_class: string;
    processing_fee_per_kg: string;
};

type PaginatedCategories = {
    data: WasteCategory[];
    links: { url: string | null; label: string; active: boolean }[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Waste categories', href: '/waste-categories' },
];

export default function Index({ categories }: { categories: PaginatedCategories }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Waste categories" />
            <main className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">Waste categories</h1>
                    <Link
                        href={route('waste-categories.create')}
                        className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
                    >
                        Create category
                    </Link>
                </div>
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="p-3">Waste code</th>
                                <th className="p-3">Category</th>
                                <th className="p-3">Hazard class</th>
                                <th className="p-3">Processing fee per kg</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.data.map((category) => (
                                <tr key={category.id} className="border-b last:border-0">
                                    <td className="p-3">{category.waste_code}</td>
                                    <td className="p-3">{category.category_name}</td>
                                    <td className="p-3">{category.hazard_class}</td>
                                    <td className="p-3">{category.processing_fee_per_kg}</td>
                                </tr>
                            ))}
                            {categories.data.length === 0 && (
                                <tr>
                                    <td className="p-3 text-muted-foreground" colSpan={4}>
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
            </main>
        </AppLayout>
    );
}
