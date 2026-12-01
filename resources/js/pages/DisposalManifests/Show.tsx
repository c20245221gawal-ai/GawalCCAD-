import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type Manifest = {
    id: number;
    generator_id: number;
    waste_category_id: number;
    transporter_id: number;
    disposal_facility_id: number;
    container_type: string;
    weight_kg: string;
    pickup_date: string;
    processing_fee: string;
    compliance_status: string;
    generator?: { company_name: string; permit_number: string } | null;
    waste_category?: { code: string; name: string; hazard_class: string; fee_per_kg: string } | null;
    transporter?: { name: string; license_number: string; hazard_class: string } | null;
    disposal_facility?: { name: string; permit_number: string } | null;
};

export default function Show({ manifest }: { manifest: Manifest }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Disposal manifests', href: route('disposal-manifests.index') },
        { title: `Manifest #${manifest.id}`, href: route('disposal-manifests.show', manifest.id) },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Manifest #${manifest.id}`} />
            <main className="flex flex-col gap-6 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">Manifest #{manifest.id}</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Disposal manifest details
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <Link
                            href={route('disposal-manifests.edit', manifest.id)}
                            className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
                        >
                            Edit manifest
                        </Link>
                        <Link href={route('disposal-manifests.index')} className="rounded-md border px-4 py-2">
                            Back to manifests
                        </Link>
                    </div>
                </div>

                <section className="grid gap-4 rounded-lg border bg-card p-6 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                        <p className="text-sm text-muted-foreground">Generator</p>
                        <p className="mt-1 font-medium">{manifest.generator?.company_name ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Waste category</p>
                        <p className="mt-1 font-medium">
                            {manifest.waste_category
                                ? `${manifest.waste_category.code} - ${manifest.waste_category.name}`
                                : '—'}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Transporter</p>
                        <p className="mt-1 font-medium">{manifest.transporter?.name ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Disposal facility</p>
                        <p className="mt-1 font-medium">{manifest.disposal_facility?.name ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Container type</p>
                        <p className="mt-1 font-medium">{manifest.container_type}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Weight</p>
                        <p className="mt-1 font-medium">{manifest.weight_kg} kg</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Pickup date</p>
                        <p className="mt-1 font-medium">{String(manifest.pickup_date).slice(0, 10)}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Processing fee</p>
                        <p className="mt-1 font-medium">{manifest.processing_fee}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Compliance status</p>
                        <p className="mt-1 font-medium capitalize">{manifest.compliance_status}</p>
                    </div>
                </section>
            </main>
        </AppLayout>
    );
}