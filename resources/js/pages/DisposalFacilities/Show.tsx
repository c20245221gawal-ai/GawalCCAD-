import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type Manifest = {
    id: number;
    pickup_date: string;
    weight_kg: string;
    waste_category?: {
        name: string;
    } | null;
};

type Facility = {
    id: number;
    name: string;
    permit_number: string;
    address: string | null;
    contact_person: string | null;
    contact_number: string | null;
    permit_expiration_date: string | null;
    is_active: boolean;
    disposal_manifests_count: number;
    permit_is_expired: boolean;
    disposal_manifests: Manifest[];
};

export default function Show({ facility }: { facility: Facility }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Disposal facilities', href: route('disposal-facilities.index') },
        { title: facility.name, href: route('disposal-facilities.show', facility.id) },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={facility.name} />
            <main className="flex flex-col gap-6 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">{facility.name}</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Disposal facility details
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <Link
                            href={route('disposal-facilities.edit', facility.id)}
                            className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
                        >
                            Edit facility
                        </Link>
                        <Link
                            href={route('disposal-facilities.index')}
                            className="rounded-md border px-4 py-2"
                        >
                            Back to facilities
                        </Link>
                    </div>
                </div>

                <section className="grid gap-4 rounded-lg border bg-card p-6 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                        <p className="text-sm text-muted-foreground">Permit number</p>
                        <p className="mt-1 font-medium">{facility.permit_number}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Status</p>
                        <p className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${facility.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                            {facility.is_active ? 'Active' : 'Inactive'}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Address</p>
                        <p className="mt-1 whitespace-pre-line font-medium">{facility.address ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Contact person</p>
                        <p className="mt-1 font-medium">{facility.contact_person ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Contact number</p>
                        <p className="mt-1 font-medium">{facility.contact_number ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Permit expiration</p>
                        <p className="mt-1 font-medium">{facility.permit_expiration_date?.slice(0, 10) ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Manifest usage count</p>
                        <p className="mt-1 font-medium">{facility.disposal_manifests_count}</p>
                    </div>
                </section>

                {facility.permit_is_expired && (
                    <p role="alert" className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-900">
                        This facility's permit has expired. Verify permit validity before accepting waste.
                    </p>
                )}

                <section className="overflow-x-auto rounded-lg border">
                    <div className="border-b p-4">
                        <h2 className="font-semibold">Recent manifests</h2>
                    </div>
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="p-3">Manifest</th>
                                <th className="p-3">Waste category</th>
                                <th className="p-3">Weight</th>
                                <th className="p-3">Pickup date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {facility.disposal_manifests.map((manifest) => (
                                <tr key={manifest.id} className="border-b last:border-0">
                                    <td className="p-3">
                                        <Link
                                            href={route('disposal-manifests.show', manifest.id)}
                                            className="text-primary hover:underline"
                                        >
                                            #{manifest.id}
                                        </Link>
                                    </td>
                                    <td className="p-3">{manifest.waste_category?.name ?? 'N/A'}</td>
                                    <td className="p-3">{manifest.weight_kg} kg</td>
                                    <td className="p-3">
                                        {String(manifest.pickup_date).slice(0, 10)}
                                    </td>
                                </tr>
                            ))}
                            {facility.disposal_manifests.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="p-6 text-center text-muted-foreground">
                                        No manifests are linked to this facility.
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