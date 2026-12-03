import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

const hazardClasses = ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9'];

type Category = {
    id: number;
    code: string;
    name: string;
    description: string | null;
    hazard_class: string;
    fee_per_kg: string;
    is_active: boolean;
};

type CategoryForm = {
    code: string;
    name: string;
    description: string;
    hazard_class: string;
    custom_hazard_class: string;
    fee_per_kg: string;
    is_active: boolean;
};

export default function Edit({ category }: { category: Category }) {
    const isPredefined = hazardClasses.includes(category.hazard_class);
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Waste categories', href: route('waste-categories.index') },
        { title: category.name, href: route('waste-categories.show', category.id) },
        { title: 'Edit', href: route('waste-categories.edit', category.id) },
    ];
    const { data, setData, put, transform, processing, errors } = useForm<CategoryForm>({
        code: category.code,
        name: category.name,
        description: category.description ?? '',
        hazard_class: isPredefined ? category.hazard_class : 'Other',
        custom_hazard_class: isPredefined ? '' : category.hazard_class,
        fee_per_kg: category.fee_per_kg,
        is_active: category.is_active,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        transform(({ custom_hazard_class, ...form }) => ({
            ...form,
            hazard_class: form.hazard_class === 'Other' ? custom_hazard_class : form.hazard_class,
        }));
        put(route('waste-categories.update', category.id));
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${category.name}`} />
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-semibold">Edit waste category</h1>
                    <p className="text-muted-foreground mt-1 text-sm">Update category details and processing rate.</p>
                </div>
                <form onSubmit={submit} className="bg-card grid gap-6 rounded-lg border p-6 sm:grid-cols-2">
                    <h2 className="text-lg font-semibold sm:col-span-2">Category information</h2>
                    <label className="grid gap-1">
                        <span className="font-medium">
                            Category code <span className="text-destructive">*</span>
                        </span>
                        <input
                            required
                            maxLength={30}
                            value={data.code}
                            onChange={(event) => setData('code', event.target.value)}
                            placeholder="HW-001"
                            className="bg-background rounded-md border px-3 py-2"
                        />
                        {errors.code && <span className="text-destructive text-sm">{errors.code}</span>}
                    </label>
                    <label className="grid gap-1">
                        <span className="font-medium">
                            Category name <span className="text-destructive">*</span>
                        </span>
                        <input
                            required
                            maxLength={255}
                            value={data.name}
                            onChange={(event) => setData('name', event.target.value)}
                            placeholder="Used Chemical Containers"
                            className="bg-background rounded-md border px-3 py-2"
                        />
                        {errors.name && <span className="text-destructive text-sm">{errors.name}</span>}
                    </label>
                    <label className="grid gap-1 sm:col-span-2">
                        <span className="font-medium">Waste description</span>
                        <textarea
                            maxLength={2000}
                            rows={3}
                            value={data.description}
                            onChange={(event) => setData('description', event.target.value)}
                            placeholder="Describe the waste materials included in this category."
                            className="bg-background rounded-md border px-3 py-2"
                        />
                        {errors.description && <span className="text-destructive text-sm">{errors.description}</span>}
                    </label>

                    <h2 className="text-lg font-semibold sm:col-span-2">Classification and processing</h2>
                    <label className="grid gap-1">
                        <span className="font-medium">
                            Hazard class <span className="text-destructive">*</span>
                        </span>
                        <select
                            required
                            value={data.hazard_class}
                            onChange={(event) => setData('hazard_class', event.target.value)}
                            className="bg-background rounded-md border px-3 py-2"
                        >
                            <option value="">Select a hazard class</option>
                            {hazardClasses.map((hazardClass) => (
                                <option key={hazardClass} value={hazardClass}>
                                    {hazardClass}
                                </option>
                            ))}
                            <option value="Other">Other (custom)</option>
                        </select>
                        {data.hazard_class === 'Other' && (
                            <input
                                required
                                maxLength={50}
                                value={data.custom_hazard_class}
                                onChange={(event) => setData('custom_hazard_class', event.target.value)}
                                placeholder="Enter custom hazard class"
                                className="bg-background mt-2 rounded-md border px-3 py-2"
                            />
                        )}
                        {errors.hazard_class && <span className="text-destructive text-sm">{errors.hazard_class}</span>}
                    </label>
                    <label className="grid gap-1">
                        <span className="font-medium">
                            Processing fee per kilogram <span className="text-destructive">*</span>
                        </span>
                        <div className="bg-background focus-within:ring-ring flex items-center rounded-md border focus-within:ring-2">
                            <span className="text-muted-foreground pl-3">₱</span>
                            <input
                                required
                                type="number"
                                min="0"
                                step="0.01"
                                value={data.fee_per_kg}
                                onChange={(event) => setData('fee_per_kg', event.target.value)}
                                placeholder="61.00"
                                className="w-full bg-transparent px-3 py-2 outline-none"
                            />
                        </div>
                        {errors.fee_per_kg && <span className="text-destructive text-sm">{errors.fee_per_kg}</span>}
                    </label>
                    <label className="grid gap-1 sm:col-span-2">
                        <span className="font-medium">Category status</span>
                        <select
                            value={data.is_active ? 'active' : 'inactive'}
                            onChange={(event) => setData('is_active', event.target.value === 'active')}
                            className="bg-background w-full rounded-md border px-3 py-2 sm:max-w-xs"
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </label>
                    <div className="flex flex-wrap gap-3 sm:col-span-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground rounded-md px-4 py-2 disabled:opacity-50"
                        >
                            {processing ? 'Saving...' : 'Update category'}
                        </button>
                        <Link href={route('waste-categories.show', category.id)} className="rounded-md border px-4 py-2">
                            Cancel
                        </Link>
                    </div>
                </form>
            </main>
        </AppLayout>
    );
}
