import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type FacilityForm = {
    name: string;
    permit_number: string;
    address: string;
    contact_person: string;
    contact_number: string;
    permit_expiration_date: string;
    is_active: boolean;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Disposal facilities', href: route('disposal-facilities.index') },
    { title: 'Create', href: route('disposal-facilities.create') },
];

export default function Create() {
    const { data, setData, post, processing, errors } = useForm<FacilityForm>({
        name: '',
        permit_number: '',
        address: '',
        contact_person: '',
        contact_number: '',
        permit_expiration_date: '',
        is_active: true,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post(route('disposal-facilities.store'));
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add disposal facility" />
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
                <h1 className="text-2xl font-semibold">Add disposal facility</h1>
                <form onSubmit={submit} className="grid gap-5 rounded-lg border bg-card p-6 sm:grid-cols-2">
                    <label className="grid gap-1 sm:col-span-2">
                        <span className="font-medium">Facility name <span className="text-destructive">*</span></span>
                        <input
                            required
                            maxLength={255}
                            value={data.name}
                            onChange={(event) => setData('name', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                        {errors.name && <span className="text-sm text-destructive">{errors.name}</span>}
                    </label>
                    <label className="grid gap-1">
                        <span className="font-medium">Permit number <span className="text-destructive">*</span></span>
                        <input
                            required
                            maxLength={100}
                            value={data.permit_number}
                            onChange={(event) => setData('permit_number', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                        {errors.permit_number && (
                            <span className="text-sm text-destructive">{errors.permit_number}</span>
                        )}
                    </label>
                    <label className="grid gap-1 sm:col-span-2">
                        <span className="font-medium">Address</span>
                        <textarea
                            maxLength={1000}
                            rows={3}
                            value={data.address}
                            onChange={(event) => setData('address', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                        {errors.address && <span className="text-sm text-destructive">{errors.address}</span>}
                    </label>
                    <label className="grid gap-1">
                        <span className="font-medium">Contact person</span>
                        <input
                            maxLength={255}
                            value={data.contact_person}
                            onChange={(event) => setData('contact_person', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                        {errors.contact_person && (
                            <span className="text-sm text-destructive">{errors.contact_person}</span>
                        )}
                    </label>
                    <label className="grid gap-1">
                        <span className="font-medium">Contact number</span>
                        <input
                            type="text"
                            inputMode="tel"
                            maxLength={13}
                            pattern="(09[0-9]{9}|\\+639[0-9]{9})"
                            placeholder="09XXXXXXXXX"
                            value={data.contact_number}
                            onChange={(event) => setData('contact_number', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                        {errors.contact_number && (
                            <span className="text-sm text-destructive">{errors.contact_number}</span>
                        )}
                    </label>
                    <label className="grid gap-1">
                        <span className="font-medium">Permit expiration date (optional)</span>
                        <input
                            type="date"
                            value={data.permit_expiration_date}
                            onChange={(event) => setData('permit_expiration_date', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                        {errors.permit_expiration_date && (
                            <span className="text-sm text-destructive">{errors.permit_expiration_date}</span>
                        )}
                    </label>
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(event) => setData('is_active', event.target.checked)}
                            className="size-4 rounded border"
                        />
                        <span>Facility is active</span>
                    </label>
                    {errors.is_active && (
                        <span className="text-sm text-destructive">{errors.is_active}</span>
                    )}
                    <div className="flex flex-wrap gap-3 sm:col-span-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
                        >
                            {processing ? 'Saving...' : 'Save facility'}
                        </button>
                        <Link
                            href={route('disposal-facilities.index')}
                            className="rounded-md border px-4 py-2"
                        >
                            Cancel
                        </Link>
                    </div>
                </form>
            </main>
        </AppLayout>
    );
}