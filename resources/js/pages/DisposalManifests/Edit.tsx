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
    is_active: boolean;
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
    compliance_status: string;
    remarks: string | null;
    processing_fee: string;
    processing_fee_per_kg: string | null;
    disposal_facility?: {
        name: string;
        permit_number: string;
        permit_status: string;
        is_active: boolean;
    } | null;
    transporter?: {
        name: string;
        license_number: string;
        hazard_class: string;
        is_active: boolean;
    } | null;
};

type EditProps = {
    manifest: Manifest;
    generators: GeneratorOption[];
    categories: CategoryOption[];
    transporters: TransporterOption[];
    facilities: FacilityOption[];
};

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

export default function Edit({
    manifest,
    generators,
    categories,
    transporters,
    facilities,
}: EditProps) {
    const category = categories.find(
        (item) => item.id === manifest.waste_category_id,
    );
    const eligibleTransporters = category
        ? transporters.filter((transporter) =>
              transporter.authorized_hazard_classes.includes(
                  normalizeHazardClass(category.hazard_class),
              ),
          )
        : [];
    const initialTransporter = eligibleTransporters.some(
        (transporter) => transporter.id === manifest.transporter_id,
    )
        ? String(manifest.transporter_id)
        : '';
    const transporterIsEligible = initialTransporter !== '';
    const facilityIsEligible = facilities.some(
        (facility) => facility.id === manifest.disposal_facility_id,
    );
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Disposal manifests', href: route('disposal-manifests.index') },
        {
            title: manifest.manifest_number,
            href: route('disposal-manifests.show', manifest.id),
        },
        { title: 'Edit', href: route('disposal-manifests.edit', manifest.id) },
    ];
    const { data, setData, put, processing, errors } = useForm<ManifestForm>({
        generator_id: String(manifest.generator_id),
        waste_category_id: String(manifest.waste_category_id),
        transporter_id: initialTransporter,
        disposal_facility_id: facilityIsEligible
            ? String(manifest.disposal_facility_id)
            : '',
        container_type: manifest.container_type,
        weight_kg: manifest.weight_kg,
        pickup_date: String(manifest.pickup_date).slice(0, 10),
        compliance_status: manifest.compliance_status.toLowerCase(),
        remarks: manifest.remarks ?? '',
    });

    const selectedGenerator = generators.find(
        (item) => String(item.id) === data.generator_id,
    );
    const selectedCategory = categories.find(
        (item) => String(item.id) === data.waste_category_id,
    );
    const currentEligibleTransporters = selectedCategory
        ? transporters.filter((transporter) =>
              transporter.authorized_hazard_classes.includes(
                  normalizeHazardClass(selectedCategory.hazard_class),
              ),
          )
        : [];
    const selectedTransporter = currentEligibleTransporters.find(
        (item) => String(item.id) === data.transporter_id,
    );
    const selectedFacility = facilities.find(
        (item) => String(item.id) === data.disposal_facility_id,
    );
    const sameCategory =
        data.waste_category_id === String(manifest.waste_category_id);
    const ratePerKg =
        sameCategory && manifest.processing_fee_per_kg !== null
            ? Number(manifest.processing_fee_per_kg)
            : Number(selectedCategory?.fee_per_kg ?? 0);
    const quantity = Number(data.weight_kg);
    const sameQuantity =
        quantity.toFixed(3) === Number(manifest.weight_kg).toFixed(3);
    const estimatedFee =
        sameCategory && sameQuantity
            ? Number(manifest.processing_fee)
            : selectedCategory && quantity > 0
              ? ratePerKg * quantity
              : null;

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        put(route('disposal-manifests.update', manifest.id));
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
            <Head title={`Edit ${manifest.manifest_number}`} />
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-semibold">Edit disposal manifest</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Reference: {manifest.manifest_number}
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="grid gap-6 rounded-lg border bg-card p-6 lg:grid-cols-2"
                >
                    <section className="grid content-start gap-4 lg:col-span-2">
                        <h2 className="text-lg font-semibold">A. Manifest information</h2>
                        <label className="grid gap-1">
                            <span className="font-medium">Manifest reference number</span>
                            <input
                                readOnly
                                value={manifest.manifest_number}
                                className="rounded-md border bg-muted px-3 py-2"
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
                                {generators.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.company_name} — {item.permit_number}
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
                                {categories
                                    .filter(
                                        (item) =>
                                            item.is_active ||
                                            item.id === manifest.waste_category_id,
                                    )
                                    .map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.code} — {item.name}
                                            {item.is_active ? '' : ' (Inactive)'}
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
                                    Current rate: {formatPeso(Number(selectedCategory.fee_per_kg))} / kg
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
                                disabled={!selectedCategory || currentEligibleTransporters.length === 0}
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
                                {currentEligibleTransporters.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.transporter_name} — {item.license_number}
                                    </option>
                                ))}
                            </select>
                            {errors.transporter_id && (
                                <span className="text-sm text-destructive">
                                    {errors.transporter_id}
                                </span>
                            )}
                        </label>
                        {selectedCategory && currentEligibleTransporters.length === 0 && (
                            <p role="status" className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
                                No active transporter is authorized for{' '}
                                {selectedCategory.hazard_class}. Review transporter status and
                                authorization before continuing.
                            </p>
                        )}
                        {!transporterIsEligible && manifest.transporter && (
                            <p role="alert" className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
                                The current transporter is inactive or is not authorized for
                                this category. Select an active transporter with matching
                                authorization.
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
                        {!facilityIsEligible && manifest.disposal_facility && (
                            <p role="alert" className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
                                The current facility, {manifest.disposal_facility.name}, is no
                                longer eligible (
                                {!manifest.disposal_facility.is_active
                                    ? 'inactive'
                                    : manifest.disposal_facility.permit_status}
                                ).
                                Select an active facility with a current permit to update this
                                manifest.
                            </p>
                        )}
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
                                Reactivate or renew a facility before updating this manifest.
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
                                    {selectedCategory ? formatPeso(ratePerKg) : '—'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Waste weight</p>
                                <p className="mt-1 font-medium">
                                    {quantity > 0 ? `${quantity.toLocaleString()} kg` : '—'}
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
                            The saved rate is retained for this manifest unless its category or
                            weight changes.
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
                            disabled={
                                processing ||
                                currentEligibleTransporters.length === 0 ||
                                facilities.length === 0
                            }
                            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
                        >
                            {processing ? 'Saving changes...' : 'Update manifest'}
                        </button>
                        <Link
                            href={route('disposal-manifests.show', manifest.id)}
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
