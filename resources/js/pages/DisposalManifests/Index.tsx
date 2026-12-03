import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

type Manifest = {
    id: number;
    manifest_number: string;
    generator?: { company_name: string } | null;
    waste_category?: { code: string; name: string } | null;
    transporter?: { name: string } | null;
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
    total: number;
};

type FilterOption = {
    id: number;
    label: string;
};

type Props = {
    manifests: PaginatedManifests;
    transporters: FilterOption[];
    facilities: FilterOption[];
    filters: {
        search: string;
        status: string;
        transporter_id: number | null;
        disposal_facility_id: number | null;
        pickup_date: string;
    };
};

type FlashProps = {
    flash: { success?: string | null; error?: string | null };
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Disposal manifests', href: route('disposal-manifests.index') },
];

function formatPeso(value: string): string {
    return `₱${Number(value).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

function statusStyle(status: string): string {
    if (status.toLowerCase() === 'compliant') {
        return 'bg-green-50 text-green-700';
    }

    if (status.toLowerCase() === 'non-compliant') {
        return 'bg-red-50 text-red-700';
    }

    return 'bg-amber-50 text-amber-800';
}

export default function Index({
    manifests,
    transporters,
    facilities,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState(filters.status);
    const [transporterId, setTransporterId] = useState(
        filters.transporter_id ? String(filters.transporter_id) : '',
    );
    const [facilityId, setFacilityId] = useState(
        filters.disposal_facility_id ? String(filters.disposal_facility_id) : '',
    );
    const [pickupDate, setPickupDate] = useState(filters.pickup_date);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const { flash } = usePage<FlashProps>().props;

    function submitFilters(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(
            route('disposal-manifests.index'),
            {
                search,
                status,
                transporter_id: transporterId,
                disposal_facility_id: facilityId,
                pickup_date: pickupDate,
            },
            { preserveState: true, replace: true },
        );
    }

    function deleteManifest(id: number, reference: string) {
        if (!window.confirm(`Delete disposal manifest ${reference}? This cannot be undone.`)) {
            return;
        }

        setDeleteError(null);
        router.delete(route('disposal-manifests.destroy', id), {
            preserveScroll: true,
            onError: (errors) => {
                setDeleteError(
                    errors.manifest ?? 'The manifest could not be deleted.',
                );
            },
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Disposal manifests" />
            <main className="flex flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">Disposal manifests</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Track waste pickups, transport, processing fees, and compliance.
                        </p>
                    </div>
                    <Link
                        href={route('disposal-manifests.create')}
                        className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
                    >
                        Add manifest
                    </Link>
                </div>

                {flash.success && (
                    <p
                        role="status"
                        className="rounded-md bg-green-50 p-3 text-sm text-green-800"
                    >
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

                <form
                    onSubmit={submitFilters}
                    className="grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-2 xl:grid-cols-3"
                >
                    <label className="grid gap-1">
                        <span className="text-sm font-medium">Search</span>
                        <input
                            type="search"
                            aria-label="Search manifests"
                            placeholder="Manifest number, generator, or category"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                    </label>
                    <label className="grid gap-1">
                        <span className="text-sm font-medium">Transporter</span>
                        <select
                            aria-label="Filter by transporter"
                            value={transporterId}
                            onChange={(event) => setTransporterId(event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        >
                            <option value="">All transporters</option>
                            {transporters.map((transporter) => (
                                <option key={transporter.id} value={transporter.id}>
                                    {transporter.label}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="grid gap-1">
                        <span className="text-sm font-medium">Disposal facility</span>
                        <select
                            aria-label="Filter by disposal facility"
                            value={facilityId}
                            onChange={(event) => setFacilityId(event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        >
                            <option value="">All facilities</option>
                            {facilities.map((facility) => (
                                <option key={facility.id} value={facility.id}>
                                    {facility.label}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="grid gap-1">
                        <span className="text-sm font-medium">Pickup date</span>
                        <input
                            type="date"
                            aria-label="Filter by pickup date"
                            value={pickupDate}
                            onChange={(event) => setPickupDate(event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                    </label>
                    <label className="grid gap-1">
                        <span className="text-sm font-medium">Compliance status</span>
                        <select
                            aria-label="Filter by compliance status"
                            value={status}
                            onChange={(event) => setStatus(event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        >
                            <option value="">All statuses</option>
                            <option value="pending">Pending</option>
                            <option value="compliant">Compliant</option>
                            <option value="non-compliant">Non-compliant</option>
                        </select>
                    </label>
                    <div className="flex items-end gap-2">
                        <button type="submit" className="rounded-md border px-4 py-2">
                            Apply filters
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setSearch('');
                                setStatus('');
                                setTransporterId('');
                                setFacilityId('');
                                setPickupDate('');
                                router.get(route('disposal-manifests.index'));
                            }}
                            className="rounded-md px-4 py-2 text-muted-foreground hover:bg-muted"
                        >
                            Clear
                        </button>
                    </div>
                </form>

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full min-w-[1250px] text-left text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="p-3">Manifest number</th>
                                <th className="p-3">Generator</th>
                                <th className="p-3">Waste category</th>
                                <th className="p-3">Transporter</th>
                                <th className="p-3">Disposal facility</th>
                                <th className="p-3">Container type</th>
                                <th className="p-3">Weight (kg)</th>
                                <th className="p-3">Processing fee</th>
                                <th className="p-3">Pickup date</th>
                                <th className="p-3">Compliance</th>
                                <th className="p-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {manifests.data.map((manifest) => (
                                <tr key={manifest.id} className="border-b last:border-0">
                                    <td className="p-3 font-medium">
                                        <Link
                                            href={route(
                                                'disposal-manifests.show',
                                                manifest.id,
                                            )}
                                            className="text-primary hover:underline"
                                        >
                                            {manifest.manifest_number}
                                        </Link>
                                    </td>
                                    <td className="p-3">
                                        {manifest.generator?.company_name ?? '—'}
                                    </td>
                                    <td className="p-3">
                                        {manifest.waste_category
                                            ? `${manifest.waste_category.code} — ${manifest.waste_category.name}`
                                            : '—'}
                                    </td>
                                    <td className="p-3">
                                        {manifest.transporter?.name ?? '—'}
                                    </td>
                                    <td className="p-3">
                                        {manifest.disposal_facility?.name ?? '—'}
                                    </td>
                                    <td className="p-3">{manifest.container_type}</td>
                                    <td className="p-3 whitespace-nowrap">
                                        {manifest.weight_kg}
                                    </td>
                                    <td className="p-3 whitespace-nowrap">
                                        {formatPeso(manifest.processing_fee)}
                                    </td>
                                    <td className="p-3 whitespace-nowrap">
                                        {String(manifest.pickup_date).slice(0, 10)}
                                    </td>
                                    <td className="p-3">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle(
                                                manifest.compliance_status,
                                            )}`}
                                        >
                                            {manifest.compliance_status}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        <div className="flex justify-end gap-3">
                                            <Link
                                                href={route(
                                                    'disposal-manifests.show',
                                                    manifest.id,
                                                )}
                                                className="text-primary hover:underline"
                                            >
                                                View
                                            </Link>
                                            <Link
                                                href={route(
                                                    'disposal-manifests.edit',
                                                    manifest.id,
                                                )}
                                                className="text-primary hover:underline"
                                            >
                                                Edit
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    deleteManifest(
                                                        manifest.id,
                                                        manifest.manifest_number,
                                                    )
                                                }
                                                className="text-destructive hover:underline"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {manifests.data.length === 0 && (
                                <tr>
                                    <td
                                        className="p-6 text-center text-muted-foreground"
                                        colSpan={11}
                                    >
                                        No disposal manifests found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground">
                        {manifests.total}{' '}
                        {manifests.total === 1 ? 'manifest' : 'manifests'}
                    </p>
                    <nav aria-label="Pagination" className="flex flex-wrap gap-2">
                        {manifests.links.map((link, index) => (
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
                <Link
                    href={route('dashboard')}
                    className="text-sm text-primary hover:underline"
                >
                    Back to dashboard
                </Link>
            </main>
        </AppLayout>
    );
}
