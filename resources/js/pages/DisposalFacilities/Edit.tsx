import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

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
};

type FacilityForm = {
    name: string;
    permit_number: string;
    facility_type: string;
    address: string;
    contact_person: string;
    contact_number: string;
    email: string;
    permit_expiration_date: string;
    is_active: boolean;
};

export default function Edit({ facility }: { facility: Facility }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Disposal facilities', href: route('disposal-facilities.index') },
        { title: facility.name, href: route('disposal-facilities.show', facility.id) },
        { title: 'Edit', href: route('disposal-facilities.edit', facility.id) },
    ];
    const { data, setData, put, processing, errors } = useForm<FacilityForm>({
        name: facility.name,
        permit_number: facility.permit_number,
        facility_type: facility.facility_type ?? '',
        address: facility.address ?? '',
        contact_person: facility.contact_person ?? '',
        contact_number: facility.contact_number ?? '',
        email: facility.email ?? '',
        permit_expiration_date: facility.permit_expiration_date?.slice(0, 10) ?? '',
        is_active: facility.is_active,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        put(route('disposal-facilities.update', facility.id));
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${facility.name}`} />
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-semibold">Edit disposal facility</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Update facility and permit details. Only facility name and permit number are required.
                    </p>
                </div>
                <form onSubmit={submit} className="bg-card grid gap-6 rounded-lg border p-6 sm:grid-cols-2">
                    <h2 className="text-lg font-semibold sm:col-span-2">Facility information</h2>
                    <label className="grid gap-1 sm:col-span-2">
                        <span className="font-medium">
                            Facility name <span className="text-destructive">*</span>
                        </span>
                        <input
                            required
                            maxLength={255}
                            value={data.name}
                            onChange={(event) => setData('name', event.target.value)}
                            placeholder="Cebu Environmental Disposal Center"
                            className="bg-background rounded-md border px-3 py-2"
                        />
                        {errors.name && <span className="text-destructive text-sm">{errors.name}</span>}
                    </label>
                    <label className="grid gap-1">
                        <span className="font-medium">
                            Permit number <span className="text-destructive">*</span>
                        </span>
                        <input
                            required
                            maxLength={100}
                            value={data.permit_number}
                            onChange={(event) => setData('permit_number', event.target.value)}
                            placeholder="DENR-EMB-2026-001"
                            className="bg-background rounded-md border px-3 py-2"
                        />
                        {errors.permit_number && <span className="text-destructive text-sm">{errors.permit_number}</span>}
                    </label>
                    <label className="grid gap-1">
                        <span className="font-medium">Facility type</span>
                        <input
                            maxLength={255}
                            value={data.facility_type}
                            onChange={(event) => setData('facility_type', event.target.value)}
                            placeholder="Hazardous Waste Treatment Facility"
                            className="bg-background rounded-md border px-3 py-2"
                        />
                        {errors.facility_type && <span className="text-destructive text-sm">{errors.facility_type}</span>}
                    </label>
                    <label className="grid gap-1 sm:col-span-2">
                        <span className="font-medium">Address</span>
                        <textarea
                            maxLength={1000}
                            rows={3}
                            value={data.address}
                            onChange={(event) => setData('address', event.target.value)}
                            placeholder="Brgy. Manta-angan, Cebu, Philippines"
                            className="bg-background rounded-md border px-3 py-2"
                        />
                        {errors.address && <span className="text-destructive text-sm">{errors.address}</span>}
                    </label>
                    <h2 className="text-lg font-semibold sm:col-span-2">Contact information</h2>
                    <label className="grid gap-1">
                        <span className="font-medium">Contact person</span>
                        <input
                            maxLength={255}
                            value={data.contact_person}
                            onChange={(event) => setData('contact_person', event.target.value)}
                            placeholder="Juan Dela Cruz"
                            className="bg-background rounded-md border px-3 py-2"
                        />
                        {errors.contact_person && <span className="text-destructive text-sm">{errors.contact_person}</span>}
                    </label>
                    <label className="grid gap-1">
                        <span className="font-medium">Contact number</span>
                        <input
                            type="text"
                            inputMode="tel"
                            maxLength={13}
                            pattern="(09[0-9]{9}|\\+639[0-9]{9})"
                            placeholder="09123456789"
                            value={data.contact_number}
                            onChange={(event) => setData('contact_number', event.target.value)}
                            className="bg-background rounded-md border px-3 py-2"
                        />
                        {errors.contact_number && <span className="text-destructive text-sm">{errors.contact_number}</span>}
                    </label>
                    <label className="grid gap-1">
                        <span className="font-medium">Email address</span>
                        <input
                            type="email"
                            maxLength={255}
                            value={data.email}
                            onChange={(event) => setData('email', event.target.value)}
                            placeholder="facility@example.com"
                            className="bg-background rounded-md border px-3 py-2"
                        />
                        {errors.email && <span className="text-destructive text-sm">{errors.email}</span>}
                    </label>
                    <h2 className="text-lg font-semibold sm:col-span-2">Permit and facility status</h2>
                    <label className="grid gap-1">
                        <span className="font-medium">Permit expiration date</span>
                        <input
                            type="date"
                            value={data.permit_expiration_date}
                            onChange={(event) => setData('permit_expiration_date', event.target.value)}
                            placeholder="2027-12-31"
                            className="bg-background rounded-md border px-3 py-2"
                        />
                        {errors.permit_expiration_date && <span className="text-destructive text-sm">{errors.permit_expiration_date}</span>}
                    </label>
                    <label className="grid gap-1">
                        <span className="font-medium">Facility status</span>
                        <select
                            value={data.is_active ? 'active' : 'inactive'}
                            onChange={(event) => setData('is_active', event.target.value === 'active')}
                            className="bg-background rounded-md border px-3 py-2"
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </label>
                    {errors.is_active && <span className="text-destructive text-sm">{errors.is_active}</span>}
                    <div className="flex flex-wrap gap-3 sm:col-span-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground rounded-md px-4 py-2 disabled:opacity-50"
                        >
                            {processing ? 'Saving...' : 'Update facility'}
                        </button>
                        <Link href={route('disposal-facilities.index')} className="rounded-md border px-4 py-2">
                            Cancel
                        </Link>
                    </div>
                </form>
            </main>
        </AppLayout>
    );
}
