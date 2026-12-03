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
    facility_type: string | null;
    address: string | null;
    contact_person: string | null;
    contact_number: string | null;
    email: string | null;
    permit_expiration_date: string | null;
    is_active: boolean;
    permit_status: 'valid' | 'expiring_soon' | 'expired' | 'no_expiration';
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
                        <p className="text-muted-foreground mt-1 text-sm">Disposal facility details</p>
                    </div>
                    <div className="flex gap-3">
                        <Link
                            href={route('disposal-facilities.edit', facility.id)}
                            className="bg-primary text-primary-foreground rounded-md px-4 py-2"
                        >
                            Edit facility
                        </Link>
                        <Link href={route('disposal-facilities.index')} className="rounded-md border px-4 py-2">
                            Back to facilities
                        </Link>
                    </div>
                </div>

                <section className="bg-card grid gap-4 rounded-lg border p-6 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                        <p className="text-muted-foreground text-sm">Permit number</p>
                        <p className="mt-1 font-medium">{facility.permit_number}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Facility type</p>
                        <p className="mt-1 font-medium">{facility.facility_type ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Status</p>
                        <p
                            className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${facility.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}
                        >
                            {facility.is_active ? 'Active' : 'Inactive'}
                        </p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Address</p>
                        <p className="mt-1 font-medium whitespace-pre-line">{facility.address ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Contact person</p>
                        <p className="mt-1 font-medium">{facility.contact_person ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Contact number</p>
                        <p className="mt-1 font-medium">{facility.contact_number ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Email address</p>
                        <p className="mt-1 font-medium">{facility.email ?? '—'}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Permit expiration</p>
                        <p className="mt-1 font-medium">
                            {facility.permit_expiration_date?.slice(0, 10) ?? '—'}
                            {' · '}
                            {facility.permit_status === 'expiring_soon'
                                ? 'Expiring soon'
                                : facility.permit_status === 'no_expiration'
                                  ? 'No expiration'
                                  : facility.permit_status === 'valid'
                                    ? 'Valid'
                                    : 'Expired'}
                        </p>
                    </div>
                    <div>
                        <p className="text-muted-foreground text-sm">Manifest usage count</p>
                        <p className="mt-1 font-medium">{facility.disposal_manifests_count}</p>
                    </div>
                </section>

                {facility.permit_status === 'expired' && (
                    <p role="alert" className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-900">
                        This facility's permit has expired. Verify permit validity before accepting waste.
                    </p>
                )}

                <section className="overflow-x-auto rounded-lg border">
                    <div className="border-b p-4">
                        <h2 className="font-semibold">Recent manifests</h2>
                    </div>
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50 border-b">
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
                                        <Link href={route('disposal-manifests.show', manifest.id)} className="text-primary hover:underline">
                                            #{manifest.id}
                                        </Link>
                                    </td>
                                    <td className="p-3">{manifest.waste_category?.name ?? 'N/A'}</td>
                                    <td className="p-3">{manifest.weight_kg} kg</td>
                                    <td className="p-3">{String(manifest.pickup_date).slice(0, 10)}</td>
                                </tr>
                            ))}
                            {facility.disposal_manifests.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="text-muted-foreground p-6 text-center">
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
