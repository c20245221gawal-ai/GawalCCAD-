import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

type Facility = {
    id: number;
    name: string;
    permit_number: string;
    facility_type: string | null;
    address: string | null;
    contact_person: string | null;
    contact_number: string | null;
    permit_expiration_date: string | null;
    is_active: boolean;
    permit_status: 'valid' | 'expiring_soon' | 'expired' | 'no_expiration';
    disposal_manifests_count: number;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Props = {
    facilities: {
        data: Facility[];
        links: PaginationLink[];
        total: number;
    };
    filters: {
        search: string;
        status: string;
        permit_status: string;
    };
};

type FlashProps = {
    flash: { success?: string | null; error?: string | null };
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Disposal facilities', href: route('disposal-facilities.index') }];

export default function Index({ facilities, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState(filters.status);
    const [permitStatus, setPermitStatus] = useState(filters.permit_status);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const { flash } = usePage<FlashProps>().props;

    function handleSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(route('disposal-facilities.index'), { search, status, permit_status: permitStatus }, { preserveState: true, replace: true });
    }

    function handleDelete(id: number) {
        if (!window.confirm('Are you sure you want to delete this facility?')) {
            return;
        }

        setDeleteError(null);
        router.delete(route('disposal-facilities.destroy', id), {
            preserveScroll: true,
            onError: (errors) => {
                setDeleteError(errors.facility ?? 'The facility could not be deleted.');
            },
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Disposal facilities" />
            <main className="flex flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">Disposal facilities</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Manage registered disposal facilities and permits.</p>
                    </div>
                    <Link href={route('disposal-facilities.create')} className="bg-primary text-primary-foreground rounded-md px-4 py-2">
                        Add facility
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
                <form onSubmit={handleSearch} className="flex flex-wrap gap-2">
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="                        Search facility name, permit number, or address"
                        aria-label="Search disposal facilities"
                        className="bg-background w-full max-w-md rounded-md border px-3 py-2"
                    />
                    <select
                        aria-label="Filter by facility status"
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                        className="bg-background rounded-md border px-3 py-2"
                    >
                        <option value="">All statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                    <select
                        aria-label="Filter by permit status"
                        value={permitStatus}
                        onChange={(event) => setPermitStatus(event.target.value)}
                        className="bg-background rounded-md border px-3 py-2"
                    >
                        <option value="">All permits</option>
                        <option value="expired">Expired permits</option>
                    </select>
                    <button type="submit" className="rounded-md border px-4 py-2">
                        Search
                    </button>
                </form>

                {deleteError && (
                    <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
                        {deleteError}
                    </p>
                )}

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50 border-b">
                            <tr>
                                <th className="p-3">Facility</th>
                                <th className="p-3">Permit number</th>
                                <th className="p-3">Facility type</th>
                                <th className="p-3">Address</th>
                                <th className="p-3">Contact person</th>
                                <th className="p-3">Contact number</th>
                                <th className="p-3">Permit expires</th>
                                <th className="p-3">Manifest usage</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {facilities.data.map((facility) => (
                                <tr key={facility.id} className="border-b last:border-0">
                                    <td className="p-3 font-medium">{facility.name}</td>
                                    <td className="p-3">{facility.permit_number}</td>
                                    <td className="p-3">{facility.facility_type ?? '—'}</td>
                                    <td className="p-3">{facility.address ?? '—'}</td>
                                    <td className="p-3">{facility.contact_person ?? '—'}</td>
                                    <td className="p-3 whitespace-nowrap">{facility.contact_number ?? '—'}</td>
                                    <td className="p-3 whitespace-nowrap">
                                        <div>{facility.permit_expiration_date?.slice(0, 10) ?? '—'}</div>
                                        <span
                                            className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                                facility.permit_status === 'expired'
                                                    ? 'bg-red-50 text-red-700'
                                                    : facility.permit_status === 'expiring_soon'
                                                      ? 'bg-amber-50 text-amber-800'
                                                      : facility.permit_status === 'valid'
                                                        ? 'bg-blue-50 text-blue-700'
                                                        : 'bg-gray-100 text-gray-600'
                                            }`}
                                        >
                                            {facility.permit_status === 'expiring_soon'
                                                ? 'Expiring soon'
                                                : facility.permit_status === 'no_expiration'
                                                  ? 'No expiration'
                                                  : facility.permit_status === 'valid'
                                                    ? 'Valid'
                                                    : 'Expired'}
                                        </span>
                                    </td>
                                    <td className="p-3">{facility.disposal_manifests_count}</td>
                                    <td className="p-3">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${facility.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}
                                        >
                                            {facility.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        <div className="flex justify-end gap-3">
                                            <Link
                                                href={route('disposal-facilities.show', facility.id)}
                                                className="text-primary underline-offset-4 hover:underline"
                                            >
                                                View
                                            </Link>
                                            <Link
                                                href={route('disposal-facilities.edit', facility.id)}
                                                className="text-primary underline-offset-4 hover:underline"
                                            >
                                                Edit
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(facility.id)}
                                                className="text-destructive underline-offset-4 hover:underline"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {facilities.data.length === 0 && (
                                <tr>
                                    <td colSpan={10} className="text-muted-foreground p-6 text-center">
                                        No disposal facilities found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <nav aria-label="Pagination" className="flex flex-wrap gap-2">
                    {facilities.links.map((link, index) => (
                        <Link
                            key={`${link.label}-${index}`}
                            href={link.url ?? '#'}
                            preserveScroll
                            className={`rounded border px-3 py-1 ${link.active ? 'bg-muted font-semibold' : ''} ${!link.url ? 'pointer-events-none opacity-50' : ''}`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </nav>
                <Link href={route('dashboard')} className="text-primary text-sm hover:underline">
                    Back to dashboard
                </Link>
            </main>
        </AppLayout>
    );
}
