import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type Manifest = {
    id: number;
    manifest_number: string;
    generator?: { company_name: string } | null;
    waste_category?: { category_name: string } | null;
    transporter?: { transporter_name: string } | null;
    disposal_facility?: { name: string } | null;
    container_type: string;
    weight_kg: string;
    pickup_date: string;
    processing_fee: string;
    compliance_status: string;
};

type PaginatedManifests = {
    data: Manifest[];
    links: { url: string | null; label: string; active: boolean }[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Disposal manifests', href: '/disposal-manifests' },
];

export default function Index({ manifests }: { manifests: PaginatedManifests }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Disposal manifests" />
            <main className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">Disposal manifests</h1>
                    <Link
                        href={route('disposal-manifests.create')}
                        className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
                    >
                        Create manifest
                    </Link>
                </div>
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="p-3">Manifest</th>
                                <th className="p-3">Generator</th>
                                <th className="p-3">Waste category</th>
                                <th className="p-3">Transporter</th>
                                <th className="p-3">Facility</th>
                                <th className="p-3">Weight (kg)</th>
                                <th className="p-3">Pickup date</th>
                                <th className="p-3">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {manifests.data.map((manifest) => (
                                <tr key={manifest.id} className="border-b last:border-0">
                                    <td className="p-3">{manifest.manifest_number}</td>
                                    <td className="p-3">{manifest.generator?.company_name ?? '—'}</td>
                                    <td className="p-3">{manifest.waste_category?.category_name ?? '—'}</td>
                                    <td className="p-3">{manifest.transporter?.transporter_name ?? '—'}</td>
                                    <td className="p-3">{manifest.disposal_facility?.name ?? '—'}</td>
                                    <td className="p-3">{manifest.weight_kg}</td>
                                    <td className="p-3">{manifest.pickup_date}</td>
                                    <td className="p-3">{manifest.compliance_status}</td>
                                </tr>
                            ))}
                            {manifests.data.length === 0 && (
                                <tr>
                                    <td className="p-3 text-muted-foreground" colSpan={8}>
                                        No disposal manifests found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <nav aria-label="Pagination" className="flex flex-wrap gap-2">
                    {manifests.links.map((link, index) => (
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
