import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

type Manifest = {
    id: number;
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

type Props = {
    manifests: PaginatedManifests;
    filters: { search: string; status: string };
};

type FlashProps = {
    flash: { success?: string | null; error?: string | null };
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Disposal manifests', href: route('disposal-manifests.index') },
];

export default function Index({ manifests, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState(filters.status);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const { flash } = usePage<FlashProps>().props;

    function submitSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(route('disposal-manifests.index'), { search, status }, {
            preserveState: true,
            replace: true,
        });
    }

    function deleteManifest(id: number) {
        if (!window.confirm(`Delete disposal manifest #${id}?`)) {
            return;
        }

        setDeleteError(null);
        router.delete(route('disposal-manifests.destroy', id), {
            preserveScroll: true,
            onError: (errors) => {
                setDeleteError(errors.manifest ?? 'The manifest could not be deleted.');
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
                            Search and manage recorded hazardous-waste pickups.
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
                        aria-label="Search disposal manifests"
                        placeholder="Search ID, container, or related records"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        className="w-full max-w-md rounded-md border bg-background px-3 py-2"
                    />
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
                    <button type="submit" className="rounded-md border px-4 py-2">
                        Filter
                    </button>
                </form>
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="p-3">Manifest</th>
                                <th className="p-3">Generator</th>
                                <th className="p-3">Waste category</th>
                                <th className="p-3">Transporter</th>
                                <th className="p-3">Facility</th>
                                <th className="p-3">Container</th>
                                <th className="p-3">Weight (kg)</th>
                                <th className="p-3">Pickup date</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {manifests.data.map((manifest) => (
                                <tr key={manifest.id} className="border-b last:border-0">
                                    <td className="p-3">
                                        <Link href={route('disposal-manifests.show', manifest.id)} className="text-primary hover:underline">
                                            #{manifest.id}
                                        </Link>
                                    </td>
                                    <td className="p-3">{manifest.generator?.company_name ?? '—'}</td>
                                    <td className="p-3">{manifest.waste_category?.name ?? '—'}</td>
                                    <td className="p-3">{manifest.transporter?.name ?? '—'}</td>
                                    <td className="p-3">{manifest.disposal_facility?.name ?? '—'}</td>
                                    <td className="p-3">{manifest.container_type}</td>
                                    <td className="p-3">{manifest.weight_kg}</td>
                                    <td className="p-3">{String(manifest.pickup_date).slice(0, 10)}</td>
                                    <td className="p-3">{manifest.compliance_status}</td>
                                    <td className="p-3">
                                        <div className="flex justify-end gap-3">
                                            <Link href={route('disposal-manifests.edit', manifest.id)} className="text-primary hover:underline">
                                                Edit
                                            </Link>
                                            <button type="button" onClick={() => deleteManifest(manifest.id)} className="text-destructive hover:underline">
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {manifests.data.length === 0 && (
                                <tr>
                                    <td className="p-3 text-muted-foreground" colSpan={10}>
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
                <Link href={route('dashboard')} className="text-sm text-primary hover:underline">
                    Back to dashboard
                </Link>
            </main>
        </AppLayout>
    );
}
