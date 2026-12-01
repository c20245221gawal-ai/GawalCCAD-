import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Option = { id: number; label: string };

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

type CreateProps = {
    generators: { id: number; company_name: string }[];
    categories: { id: number; code: string; name: string; fee_per_kg: string }[];
    transporters: { id: number; name: string; hazard_class: string }[];
    facilities: { id: number; name: string }[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Disposal manifests', href: route('disposal-manifests.index') },
    { title: 'Create', href: route('disposal-manifests.create') },
];

export default function Create({ generators, categories, transporters, facilities }: CreateProps) {
    const { data, setData, post, processing, errors } = useForm<ManifestForm>({
        generator_id: '',
        waste_category_id: '',
        transporter_id: '',
        disposal_facility_id: '',
        container_type: '',
        weight_kg: '',
        pickup_date: '',
        compliance_status: 'pending',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post(route('disposal-manifests.store'));
    }

    function selectField(
        name: 'generator_id' | 'waste_category_id' | 'transporter_id' | 'disposal_facility_id',
        label: string,
        options: Option[],
    ) {
        return (
            <label className="grid gap-1">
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
                {errors[name] && <span className="text-sm text-destructive">{errors[name]}</span>}
            </label>
        );
    }

    function textField(name: 'container_type' | 'weight_kg' | 'pickup_date', label: string, type = 'text') {
        return (
            <label className="grid gap-1">
                <span>{label}</span>
                <input
                    required
                    type={type}
                    min={type === 'number' ? '0.001' : undefined}
                    step={type === 'number' ? '0.001' : undefined}
                    value={data[name]}
                    onChange={(event) => setData(name, event.target.value)}
                    className="rounded-md border bg-background px-3 py-2"
                />
                {errors[name] && <span className="text-sm text-destructive">{errors[name]}</span>}
            </label>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create disposal manifest" />
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
                <h1 className="text-2xl font-semibold">Create disposal manifest</h1>
                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                    {selectField(
                        'generator_id',
                        'Generator',
                        generators.map((item) => ({ id: item.id, label: item.company_name })),
                    )}
                    {selectField(
                        'waste_category_id',
                        'Waste category',
                        categories.map((item) => ({
                            id: item.id,
                            label: `${item.code} - ${item.name}`,
                        })),
                    )}
                    {selectField(
                        'transporter_id',
                        'Transporter',
                        transporters.map((item) => ({
                            id: item.id,
                            label: `${item.name} (${item.hazard_class})`,
                        })),
                    )}
                    {selectField(
                        'disposal_facility_id',
                        'Disposal facility',
                        facilities.map((item) => ({ id: item.id, label: item.name })),
                    )}
                    {textField('container_type', 'Container type')}
                    {textField('weight_kg', 'Weight (kg)', 'number')}
                    {textField('pickup_date', 'Pickup date', 'date')}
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
                        Processing fee is calculated automatically from the category rate and weight.
                    </p>
                    <div className="flex gap-3 sm:col-span-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
                        >
                            {processing ? 'Saving...' : 'Save manifest'}
                        </button>
                        <Link href={route('disposal-manifests.index')} className="rounded-md border px-4 py-2">
                            Cancel
                        </Link>
                    </div>
                </form>
            </main>
        </AppLayout>
    );
}
