import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type Manifest = {
    id: number;
    container_type: string;
    weight_kg: string;
    processing_fee: string;
    processing_fee_per_kg: string | null;
    pickup_date: string;
    compliance_status: string;
    generator?: { company_name: string } | null;
    transporter?: { name: string } | null;
    disposal_facility?: { name: string } | null;
};

type Category = {
    id: number;
    code: string;
    name: string;
    description: string | null;
    hazard_class: string;
    fee_per_kg: string;
    is_active: boolean;
    disposal_manifests_count: number;
    disposal_manifests: Manifest[];
};

export default function Show({ category }: { category: Category }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Waste categories', href: route('waste-categories.index') },
        { title: category.name, href: route('waste-categories.show', category.id) },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={category.name} />
            <main className="flex flex-col gap-6 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">{category.name}</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Waste category details</p>
                    </div>
                    <div className="flex gap-3">
                        <Link href={route('waste-categories.edit', category.id)} className="bg-primary text-primary-foreground rounded-md px-4 py-2">
                            Edit category
                        </Link>
                        <Link href={route('waste-categories.index')} className="rounded-md border px-4 py-2">
                            Back to categories
                        </Link>
                    </div>
                </div>

                <section className="bg-card grid gap-4 rounded-lg border p-6 sm:grid-cols-4">
                    <div>
                        <p className="text-muted-foreground text-sm">Code</p>
                        <p className="mt-1 font-medium">{category.code}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Category name</p>
                        <p className="mt-1 font-medium">{category.name}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Hazard class</p>
                        <p className="mt-1 font-medium">{category.hazard_class}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Fee per kg</p>
                        <p className="mt-1 font-medium">₱{category.fee_per_kg}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Status</p>
                        <p className="mt-1">
                            <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                    category.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
                                }`}
                            >
                                {category.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </p>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                        <p className="text-muted-foreground text-sm">Description</p>
                        <p className="mt-1 font-medium whitespace-pre-line">{category.description ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Manifest usage</p>
                        <p className="mt-1 font-medium">{category.disposal_manifests_count}</p>
                    </div>
                </section>

                <section className="overflow-x-auto rounded-lg border">
                    <div className="border-b p-4">
                        <h2 className="font-semibold">Linked disposal manifests</h2>
                    </div>
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50 border-b">
                            <tr>
                                <th className="p-3">Manifest</th>
                                <th className="p-3">Generator</th>
                                <th className="p-3">Transporter</th>
                                <th className="p-3">Facility</th>
                                <th className="p-3">Weight (kg)</th>
                                <th className="p-3">Fee per kg</th>
                                <th className="p-3">Total fee</th>
                                <th className="p-3">Pickup date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {category.disposal_manifests.map((manifest) => (
                                <tr key={manifest.id} className="border-b last:border-0">
                                    <td className="p-3">
                                        <Link href={route('disposal-manifests.show', manifest.id)} className="text-primary hover:underline">
                                            #{manifest.id}
                                        </Link>
                                    </td>
                                    <td className="p-3">{manifest.generator?.company_name ?? '—'}</td>
                                    <td className="p-3">{manifest.transporter?.name ?? '—'}</td>
                                    <td className="p-3">{manifest.disposal_facility?.name ?? '—'}</td>
                                    <td className="p-3">{manifest.weight_kg}</td>
                                    <td className="p-3">₱{manifest.processing_fee_per_kg ?? '—'}</td>
                                    <td className="p-3">₱{manifest.processing_fee}</td>
                                    <td className="p-3">{String(manifest.pickup_date).slice(0, 10)}</td>
                                </tr>
                            ))}
                            {category.disposal_manifests.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="text-muted-foreground p-6 text-center">
                                        No manifests use this category.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </section>
            </main>
        </AppLayout>
    );
}
