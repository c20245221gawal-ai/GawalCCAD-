import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type Manifest = {
    id: number;
    container_type: string;
    weight_kg: string;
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
    hazard_class: string;
    fee_per_kg: string;
    is_active: boolean;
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
                        <p className="mt-1 text-sm text-muted-foreground">
                            Waste category details
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <Link
                            href={route('waste-categories.edit', category.id)}
                            className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
                        >
                            Edit category
                        </Link>
                        <Link href={route('waste-categories.index')} className="rounded-md border px-4 py-2">
                            Back to categories
                        </Link>
                    </div>
                </div>

                <section className="grid gap-4 rounded-lg border bg-card p-6 sm:grid-cols-4">
                    <div>
                        <p className="text-sm text-muted-foreground">Code</p>
                        <p className="mt-1 font-medium">{category.code}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Hazard class</p>
                        <p className="mt-1 font-medium">{category.hazard_class}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Fee per kg</p>
                        <p className="mt-1 font-medium">{category.fee_per_kg}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Status</p>
                        <p className="mt-1 font-medium">{category.is_active ? 'Active' : 'Inactive'}</p>
                    </div>
                </section>

                <section className="overflow-x-auto rounded-lg border">
                    <div className="border-b p-4">
                        <h2 className="font-semibold">Linked disposal manifests</h2>
                    </div>
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="p-3">Manifest</th>
                                <th className="p-3">Generator</th>
                                <th className="p-3">Transporter</th>
                                <th className="p-3">Facility</th>
                                <th className="p-3">Weight (kg)</th>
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
                                    <td className="p-3">{String(manifest.pickup_date).slice(0, 10)}</td>
                                </tr>
                            ))}
                            {category.disposal_manifests.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="p-6 text-center text-muted-foreground">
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