import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type GeneratorOption = {
    id: number;
    company_name: string;
    permit_number: string;
};

type CategoryOption = {
    id: number;
    code: string;
    name: string;
    hazard_class: string;
    fee_per_kg: string;
};

type TransporterOption = {
    id: number;
    transporter_name: string;
    license_number: string;
    authorized_hazard_class: string;
    authorized_hazard_classes: string[];
};

type FacilityOption = {
    id: number;
    name: string;
    permit_number: string;
    facility_type: string | null;
    address: string | null;
    permit_expiration_date: string | null;
    permit_status: string;
};

type ManifestForm = {
    generator_id: string;
    waste_category_id: string;
    transporter_id: string;
    disposal_facility_id: string;
    container_type: string;
    weight_kg: string;
    pickup_date: string;
    compliance_status: string;
    remarks: string;
};

type CreateProps = {
    generators: GeneratorOption[];
    categories: CategoryOption[];
    transporters: TransporterOption[];
    facilities: FacilityOption[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Disposal manifests', href: route('disposal-manifests.index') },
    { title: 'Create', href: route('disposal-manifests.create') },
];

function formatPeso(value: number): string {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 2,
    }).format(value);
}

function normalizeHazardClass(value: string): string {
    return value
        .trim()
        .toUpperCase()
        .replace(/^(HAZARD\s+)?CLASS\s*[:#-]?\s*/, '')
        .replace(/\s+/g, '');
}

export default function Create({
    generators,
    categories,
    transporters,
    facilities,
}: CreateProps) {
    const { data, setData, post, processing, errors } = useForm<ManifestForm>({
        generator_id: '',
        waste_category_id: '',
        transporter_id: '',
        disposal_facility_id: '',
        container_type: '',
        weight_kg: '',
        pickup_date: '',
        compliance_status: 'pending',
        remarks: '',
    });

    const selectedGenerator = generators.find(
        (generator) => String(generator.id) === data.generator_id,
    );
    const selectedCategory = categories.find(
        (category) => String(category.id) === data.waste_category_id,
    );
    const eligibleTransporters = selectedCategory
        ? transporters.filter((transporter) =>
              transporter.authorized_hazard_classes.includes(
                  normalizeHazardClass(selectedCategory.hazard_class),
              ),
          )
        : [];
    const selectedTransporter = eligibleTransporters.find(
        (transporter) => String(transporter.id) === data.transporter_id,
    );
    const selectedFacility = facilities.find(
        (facility) => String(facility.id) === data.disposal_facility_id,
    );
    const weight = Number(data.weight_kg);
    const estimatedFee =
        selectedCategory && weight > 0
            ? Number(selectedCategory.fee_per_kg) * weight
            : null;

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post(route('disposal-manifests.store'));
    }

    function changeCategory(categoryId: string) {
        setData((current) => ({
            ...current,
            waste_category_id: categoryId,
            transporter_id: '',
        }));
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create disposal manifest" />
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-semibold">Create disposal manifest</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Record a waste pickup and its chain of custody.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="grid gap-6 rounded-lg border bg-card p-6 lg:grid-cols-2"
                >
                    <section className="grid content-start gap-4 lg:col-span-2">
                        <div>
                            <h2 className="text-lg font-semibold">A. Manifest information</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                A unique reference number is assigned automatically when saved.
                            </p>
                        </div>
                        <label className="grid gap-1">
                            <span className="font-medium">Manifest reference number</span>
                            <input
                                readOnly
                                value="Generated automatically on save"
                                className="rounded-md border bg-muted px-3 py-2 text-muted-foreground"
                            />
                        </label>
                        <label className="grid gap-1">
                            <span className="font-medium">
                                Pickup date <span className="text-destructive">*</span>
                            </span>
                            <input
                                required
                                type="date"
                                value={data.pickup_date}
                                onChange={(event) =>
                                    setData('pickup_date', event.target.value)
                                }
                                className="rounded-md border bg-background px-3 py-2"
                            />
                            {errors.pickup_date && (
                                <span className="text-sm text-destructive">
                                    {errors.pickup_date}
                                </span>
                            )}
                        </label>
                    </section>

                    <section className="grid content-start gap-4">
                        <h2 className="text-lg font-semibold">B. Generator information</h2>
                        <label className="grid gap-1">
                            <span className="font-medium">
                                Generator <span className="text-destructive">*</span>
                            </span>
                            <select
                                required
                                value={data.generator_id}
                                onChange={(event) =>
                                    setData('generator_id', event.target.value)
                                }
                                className="rounded-md border bg-background px-3 py-2"
                            >
                                <option value="">Select a generator</option>
                                {generators.map((generator) => (
                                    <option key={generator.id} value={generator.id}>
                                        {generator.company_name} — {generator.permit_number}
                                    </option>
                                ))}
                            </select>
                            {errors.generator_id && (
                                <span className="text-sm text-destructive">
                                    {errors.generator_id}
                                </span>
                            )}
                        </label>
                        {selectedGenerator && (
                            <div className="rounded-md bg-muted/40 p-3 text-sm">
                                <p className="font-medium">{selectedGenerator.company_name}</p>
                                <p className="text-muted-foreground">
                                    Permit: {selectedGenerator.permit_number}
                                </p>
                            </div>
                        )}
                    </section>

                    <section className="grid content-start gap-4">
                        <h2 className="text-lg font-semibold">C. Waste information</h2>
                        <label className="grid gap-1">
                            <span className="font-medium">
                                Waste category <span className="text-destructive">*</span>
                            </span>
                            <select
                                required
                                value={data.waste_category_id}
                                onChange={(event) => changeCategory(event.target.value)}
                                className="rounded-md border bg-background px-3 py-2"
                            >
                                <option value="">Select a waste category</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.code} — {category.name}
                                    </option>
                                ))}
                            </select>
                            {errors.waste_category_id && (
                                <span className="text-sm text-destructive">
                                    {errors.waste_category_id}
                                </span>
                            )}
                        </label>
                        {selectedCategory && (
                            <div className="rounded-md bg-muted/40 p-3 text-sm">
                                <p className="font-medium">{selectedCategory.name}</p>
                                <p className="text-muted-foreground">
                                    Hazard class: {selectedCategory.hazard_class}
                                </p>
                                <p className="text-muted-foreground">
                                    Rate: {formatPeso(Number(selectedCategory.fee_per_kg))} / kg
                                </p>
                            </div>
                        )}
                        <label className="grid gap-1">
                            <span className="font-medium">
                                Container type <span className="text-destructive">*</span>
                            </span>
                            <input
                                required
                                maxLength={100}
                                value={data.container_type}
                                onChange={(event) =>
                                    setData('container_type', event.target.value)
                                }
                                placeholder="Sealed drum, IBC tote, or bag"
                                className="rounded-md border bg-background px-3 py-2"
                            />
                            {errors.container_type && (
                                <span className="text-sm text-destructive">
                                    {errors.container_type}
                                </span>
                            )}
                        </label>
                        <label className="grid gap-1">
                            <span className="font-medium">
                                Weight (kg) <span className="text-destructive">*</span>
                            </span>
                            <input
                                required
                                type="number"
                                min="0.001"
                                step="0.001"
                                value={data.weight_kg}
                                onChange={(event) => setData('weight_kg', event.target.value)}
                                placeholder="50.000"
                                className="rounded-md border bg-background px-3 py-2"
                            />
                            {errors.weight_kg && (
                                <span className="text-sm text-destructive">
                                    {errors.weight_kg}
                                </span>
                            )}
                        </label>
                    </section>

                    <section className="grid content-start gap-4">
                        <h2 className="text-lg font-semibold">
                            D. Transportation information
                        </h2>
                        <label className="grid gap-1">
                            <span className="font-medium">
                                Authorized transporter{' '}
                                <span className="text-destructive">*</span>
                            </span>
                            <select
                                required
                                disabled={!selectedCategory || eligibleTransporters.length === 0}
                                value={data.transporter_id}
                                onChange={(event) =>
                                    setData('transporter_id', event.target.value)
                                }
                                className="rounded-md border bg-background px-3 py-2 disabled:opacity-60"
                            >
                                <option value="">
                                    {selectedCategory
                                        ? 'Select an authorized transporter'
                                        : 'Select a waste category first'}
                                </option>
                                {eligibleTransporters.map((transporter) => (
                                    <option key={transporter.id} value={transporter.id}>
                                        {transporter.transporter_name} —{' '}
                                        {transporter.license_number}
                                    </option>
                                ))}
                            </select>
                            {errors.transporter_id && (
                                <span className="text-sm text-destructive">
                                    {errors.transporter_id}
                                </span>
                            )}
                        </label>
                        {selectedCategory && eligibleTransporters.length === 0 && (
                            <p role="status" className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
                                No active transporter is authorized for{' '}
                                {selectedCategory.hazard_class}. Review transporter status and
                                authorization before continuing.
                            </p>
                        )}
                        {selectedTransporter && (
                            <div className="rounded-md bg-muted/40 p-3 text-sm">
                                <p className="font-medium">
                                    {selectedTransporter.transporter_name}
                                </p>
                                <p className="text-muted-foreground">
                                    License: {selectedTransporter.license_number}
                                </p>
                                <p className="text-muted-foreground">
                                    Authorized hazard classes:{' '}
                                    {selectedTransporter.authorized_hazard_class}
                                </p>
                            </div>
                        )}
                    </section>

                    <section className="grid content-start gap-4">
                        <h2 className="text-lg font-semibold">
                            E. Disposal facility information
                        </h2>
                        <label className="grid gap-1">
                            <span className="font-medium">
                                Disposal facility <span className="text-destructive">*</span>
                            </span>
                            <select
                                required
                                value={data.disposal_facility_id}
                                onChange={(event) =>
                                    setData('disposal_facility_id', event.target.value)
                                }
                                className="rounded-md border bg-background px-3 py-2"
                            >
                                <option value="">Select an eligible facility</option>
                                {facilities.map((facility) => (
                                    <option key={facility.id} value={facility.id}>
                                        {facility.name} — {facility.permit_number}
                                    </option>
                                ))}
                            </select>
                            {errors.disposal_facility_id && (
                                <span className="text-sm text-destructive">
                                    {errors.disposal_facility_id}
                                </span>
                            )}
                        </label>
                        {facilities.length === 0 && (
                            <p role="status" className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
                                No active facilities with a current permit are available.
                                Reactivate or renew a facility before creating a manifest.
                            </p>
                        )}
                        {selectedFacility && (
                            <div className="rounded-md bg-muted/40 p-3 text-sm">
                                <p className="font-medium">{selectedFacility.name}</p>
                                <p className="text-muted-foreground">
                                    {selectedFacility.facility_type || 'Disposal facility'}
                                </p>
                                <p className="text-muted-foreground">
                                    Permit: {selectedFacility.permit_number}
                                </p>
                                <p className="text-muted-foreground">
                                    Address: {selectedFacility.address || 'Not provided'}
                                </p>
                                <p className="text-muted-foreground">
                                    Permit expires:{' '}
                                    {selectedFacility.permit_expiration_date?.slice(0, 10) ||
                                        'No expiration date'}
                                </p>
                                <span
                                    className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                        selectedFacility.permit_status === 'expiring_soon'
                                            ? 'bg-amber-50 text-amber-800'
                                            : 'bg-green-50 text-green-700'
                                    }`}
                                >
                                    {selectedFacility.permit_status === 'no_expiration'
                                        ? 'No expiration'
                                        : selectedFacility.permit_status === 'expiring_soon'
                                          ? 'Permit expiring soon'
                                          : 'Valid permit'}{' '}
                                    · Active
                                </span>
                            </div>
                        )}
                    </section>

                    <section className="grid content-start gap-4 lg:col-span-2">
                        <h2 className="text-lg font-semibold">F. Processing fee</h2>
                        <div
                            aria-live="polite"
                            className="grid gap-3 rounded-lg border bg-muted/30 p-4 sm:grid-cols-3"
                        >
                            <div>
                                <p className="text-sm text-muted-foreground">Rate per kg</p>
                                <p className="mt-1 font-medium">
                                    {selectedCategory
                                        ? formatPeso(Number(selectedCategory.fee_per_kg))
                                        : '—'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Waste weight</p>
                                <p className="mt-1 font-medium">
                                    {weight > 0 ? `${weight.toLocaleString()} kg` : '—'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Estimated total
                                </p>
                                <p className="mt-1 text-xl font-semibold text-primary">
                                    {estimatedFee === null ? '—' : formatPeso(estimatedFee)}
                                </p>
                            </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Final fee is recalculated and stored by the server.
                        </p>
                    </section>

                    <section className="grid content-start gap-4 lg:col-span-2">
                        <h2 className="text-lg font-semibold">G. Compliance information</h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="grid gap-1">
                                <span className="font-medium">Compliance status</span>
                                <select
                                    value={data.compliance_status}
                                    onChange={(event) =>
                                        setData('compliance_status', event.target.value)
                                    }
                                    className="rounded-md border bg-background px-3 py-2"
                                >
                                    <option value="pending">Pending</option>
                                    <option value="compliant">Compliant</option>
                                    <option value="non-compliant">Non-compliant</option>
                                </select>
                                {errors.compliance_status && (
                                    <span className="text-sm text-destructive">
                                        {errors.compliance_status}
                                    </span>
                                )}
                            </label>
                            <label className="grid gap-1 sm:col-span-2">
                                <span className="font-medium">Remarks / notes</span>
                                <textarea
                                    maxLength={2000}
                                    rows={3}
                                    value={data.remarks}
                                    onChange={(event) =>
                                        setData('remarks', event.target.value)
                                    }
                                    placeholder="Optional handling, inspection, or compliance notes"
                                    className="rounded-md border bg-background px-3 py-2"
                                />
                                {errors.remarks && (
                                    <span className="text-sm text-destructive">
                                        {errors.remarks}
                                    </span>
                                )}
                            </label>
                        </div>
                    </section>

                    <div className="flex flex-wrap gap-3 lg:col-span-2">
                        <button
                            type="submit"
                            disabled={processing || eligibleTransporters.length === 0 || facilities.length === 0}
                            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
                        >
                            {processing ? 'Saving manifest...' : 'Save manifest'}
                        </button>
                        <Link
                            href={route('disposal-manifests.index')}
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
