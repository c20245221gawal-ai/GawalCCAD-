import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type Manifest = {
    id: number;
    manifest_number: string;
    generator_id: number;
    waste_category_id: number;
    transporter_id: number;
    disposal_facility_id: number;
    container_type: string;
    weight_kg: string;
    pickup_date: string;
    processing_fee: string;
    processing_fee_per_kg: string | null;
    compliance_status: string;
    remarks: string | null;
    generator?: { company_name: string; permit_number: string } | null;
    waste_category?: {
        code: string;
        name: string;
        hazard_class: string;
        fee_per_kg: string;
    } | null;
    transporter?: {
        name: string;
        license_number: string;
        hazard_class: string;
    } | null;
    disposal_facility?: {
        name: string;
        permit_number: string;
        facility_type: string | null;
        address: string | null;
        permit_expiration_date: string | null;
        permit_status: string;
        is_active: boolean;
    } | null;
};

function complianceStyle(status: string): string {
    if (status.toLowerCase() === 'compliant') {
        return 'bg-green-50 text-green-700';
    }

    if (status.toLowerCase() === 'non-compliant') {
        return 'bg-red-50 text-red-700';
    }

    return 'bg-amber-50 text-amber-800';
}

export default function Show({ manifest }: { manifest: Manifest }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Disposal manifests', href: route('disposal-manifests.index') },
        {
            title: manifest.manifest_number,
            href: route('disposal-manifests.show', manifest.id),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={manifest.manifest_number} />
            <main className="flex flex-col gap-6 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            {manifest.manifest_number}
                        </h1>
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
                        <Link
                            href={route('disposal-manifests.index')}
                            className="rounded-md border px-4 py-2"
                        >
                            Back to manifests
                        </Link>
                    </div>
                </div>

                <section className="grid gap-5 rounded-lg border bg-card p-6 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                        <p className="text-sm text-muted-foreground">Generator</p>
                        <p className="mt-1 font-medium">
                            {manifest.generator?.company_name ?? '—'}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Permit: {manifest.generator?.permit_number ?? '—'}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Waste category</p>
                        <p className="mt-1 font-medium">
                            {manifest.waste_category
                                ? `${manifest.waste_category.code} — ${manifest.waste_category.name}`
                                : '—'}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Hazard class: {manifest.waste_category?.hazard_class ?? '—'}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Transporter</p>
                        <p className="mt-1 font-medium">
                            {manifest.transporter?.name ?? '—'}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            License: {manifest.transporter?.license_number ?? '—'}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Authorized class: {manifest.transporter?.hazard_class ?? '—'}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Disposal facility</p>
                        <p className="mt-1 font-medium">
                            {manifest.disposal_facility?.name ?? '—'}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Permit: {manifest.disposal_facility?.permit_number ?? '—'}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {manifest.disposal_facility?.facility_type || 'Facility type not provided'}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {manifest.disposal_facility?.address || 'Address not provided'}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Permit expiration:{' '}
                            {manifest.disposal_facility?.permit_expiration_date?.slice(0, 10) ||
                                'No expiration date'}
                            {manifest.disposal_facility?.permit_status === 'expired' &&
                                ' (Expired)'}
                        </p>
                        {manifest.disposal_facility &&
                            !manifest.disposal_facility.is_active && (
                                <span className="mt-2 inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                                    Inactive
                                </span>
                            )}
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Container type</p>
                        <p className="mt-1 font-medium">{manifest.container_type}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Pickup date</p>
                        <p className="mt-1 font-medium">
                            {String(manifest.pickup_date).slice(0, 10)}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Waste weight</p>
                        <p className="mt-1 font-medium">{manifest.weight_kg} kg</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Processing rate</p>
                        <p className="mt-1 font-medium">
                            ₱{manifest.processing_fee_per_kg ?? '—'} / kg
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Total processing fee</p>
                        <p className="mt-1 text-lg font-semibold text-primary">
                            ₱{manifest.processing_fee}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Compliance status</p>
                        <span
                            className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${complianceStyle(
                                manifest.compliance_status,
                            )}`}
                        >
                            {manifest.compliance_status}
                        </span>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                        <p className="text-sm text-muted-foreground">Remarks / notes</p>
                        <p className="mt-1 whitespace-pre-line font-medium">
                            {manifest.remarks || '—'}
                        </p>
                    </div>
                </section>
            </main>
        </AppLayout>
    );
}
