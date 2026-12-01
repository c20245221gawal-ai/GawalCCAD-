import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type ManifestForm = {
    generator_id: string;
    waste_category_id: string;
    transporter_id: string;
    disposal_facility_id: string;
    container_type: string;
    weight_kg: string;
    pickup_date: string;
    compliance_status: string;
};

type Manifest = ManifestForm & {
    id: number;
    processing_fee: string;
};

type EditProps = {
    manifest: Manifest;
    generators: { id: number; company_name: string }[];
    categories: { id: number; code: string; name: string; fee_per_kg: string; is_active: boolean }[];
    transporters: { id: number; name: string; hazard_class: string; is_active: boolean }[];
    facilities: { id: number; name: string; is_active: boolean }[];
};

export default function Edit({
    manifest,
    generators,
    categories,
    transporters,
    facilities,
}: EditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Disposal manifests', href: route('disposal-manifests.index') },
        { title: `Manifest #${manifest.id}`, href: route('disposal-manifests.show', manifest.id) },
        { title: 'Edit', href: route('disposal-manifests.edit', manifest.id) },
    ];
    const { data, setData, put, processing, errors } = useForm<ManifestForm>({
        generator_id: String(manifest.generator_id),
        waste_category_id: String(manifest.waste_category_id),
        transporter_id: String(manifest.transporter_id),
        disposal_facility_id: String(manifest.disposal_facility_id),
        container_type: manifest.container_type,
        weight_kg: manifest.weight_kg,
        pickup_date: String(manifest.pickup_date).slice(0, 10),
        compliance_status: manifest.compliance_status.toLowerCase(),
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        put(route('disposal-manifests.update', manifest.id));
    }

    const selectFields = [
        {
            name: 'generator_id',
            label: 'Generator',
            options: generators.map((item) => ({
                id: item.id,
                label: item.company_name,
            })),
        },
        {
            name: 'waste_category_id',
            label: 'Waste category',
            options: categories.map((item) => ({
                id: item.id,
                label: `${item.code} - ${item.name}${item.is_active ? '' : ' (Inactive)'}`,
            })),
        },
        {
            name: 'transporter_id',
            label: 'Transporter',
            options: transporters.map((item) => ({
                id: item.id,
                label: `${item.name} (${item.hazard_class})${item.is_active ? '' : ' (Inactive)'}`,
            })),
        },
        {
            name: 'disposal_facility_id',
            label: 'Disposal facility',
            options: facilities.map((item) => ({
                id: item.id,
                label: `${item.name}${item.is_active ? '' : ' (Inactive)'}`,
            })),
        },
    ] as const;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit manifest #${manifest.id}`} />
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
                <h1 className="text-2xl font-semibold">Edit manifest #{manifest.id}</h1>
                <form onSubmit={submit} className="grid gap-4 rounded-lg border bg-card p-6 sm:grid-cols-2">
                    {selectFields.map(({ name, label, options }) => (
                        <label key={name} className="grid gap-1">
                            <span>{label}</span>
                            <select
                                required
                                value={data[name]}
                                onChange={(event) => setData(name, event.target.value)}
                                className="rounded-md border bg-background px-3 py-2"
                            >
                                <option value="">Select {label.toLowerCase()}</option>
                                {options.map((option) => (
                                    <option key={option.id} value={option.id}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            {errors[name] && (
                                <span className="text-sm text-destructive">{errors[name]}</span>
                            )}
                        </label>
                    ))}
                    <label className="grid gap-1">
                        <span>Container type</span>
                        <input
                            required
                            maxLength={100}
                            value={data.container_type}
                            onChange={(event) => setData('container_type', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                        {errors.container_type && (
                            <span className="text-sm text-destructive">{errors.container_type}</span>
                        )}
                    </label>
                    <label className="grid gap-1">
                        <span>Weight (kg)</span>
                        <input
                            required
                            type="number"
                            min="0.001"
                            step="0.001"
                            value={data.weight_kg}
                            onChange={(event) => setData('weight_kg', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                        {errors.weight_kg && (
                            <span className="text-sm text-destructive">{errors.weight_kg}</span>
                        )}
                    </label>
                    <label className="grid gap-1">
                        <span>Pickup date</span>
                        <input
                            required
                            type="date"
                            value={data.pickup_date}
                            onChange={(event) => setData('pickup_date', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                        {errors.pickup_date && (
                            <span className="text-sm text-destructive">{errors.pickup_date}</span>
                        )}
                    </label>
                    <label className="grid gap-1">
                        <span>Compliance status</span>
                        <select
                            required
                            value={data.compliance_status}
                            onChange={(event) => setData('compliance_status', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        >
                            <option value="pending">Pending</option>
                            <option value="compliant">Compliant</option>
                            <option value="non-compliant">Non-compliant</option>
                        </select>
                        {errors.compliance_status && (
                            <span className="text-sm text-destructive">{errors.compliance_status}</span>
                        )}
                    </label>
                    <p className="text-sm text-muted-foreground sm:col-span-2">
                        Current processing fee: {manifest.processing_fee}. It will be recalculated from the selected category and weight.
                    </p>
                    <div className="flex gap-3 sm:col-span-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
                        >
                            {processing ? 'Saving...' : 'Update manifest'}
                        </button>
                        <Link href={route('disposal-manifests.show', manifest.id)} className="rounded-md border px-4 py-2">
                            Cancel
                        </Link>
                    </div>
                </form>
            </main>
        </AppLayout>
    );
}