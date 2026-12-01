import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Category = {
    id: number;
    code: string;
    name: string;
    hazard_class: string;
    fee_per_kg: string;
    is_active: boolean;
};

type CategoryForm = {
    code: string;
    name: string;
    hazard_class: string;
    fee_per_kg: string;
    is_active: boolean;
};

export default function Edit({ category }: { category: Category }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Waste categories', href: route('waste-categories.index') },
        { title: category.name, href: route('waste-categories.show', category.id) },
        { title: 'Edit', href: route('waste-categories.edit', category.id) },
    ];
    const { data, setData, put, processing, errors } = useForm<CategoryForm>({
        code: category.code,
        name: category.name,
        hazard_class: category.hazard_class,
        fee_per_kg: category.fee_per_kg,
        is_active: category.is_active,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        put(route('waste-categories.update', category.id));
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${category.name}`} />
            <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
                <h1 className="text-2xl font-semibold">Edit waste category</h1>
                <form onSubmit={submit} className="grid gap-4 rounded-lg border bg-card p-6">
                    <label className="grid gap-1">
                        <span>Category code</span>
                        <input
                            required
                            maxLength={30}
                            value={data.code}
                            onChange={(event) => setData('code', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                        {errors.code && <span className="text-sm text-destructive">{errors.code}</span>}
                    </label>
                    <label className="grid gap-1">
                        <span>Category name</span>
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
                        <span>Hazard class</span>
                        <input
                            required
                            maxLength={50}
                            value={data.hazard_class}
                            onChange={(event) => setData('hazard_class', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                        {errors.hazard_class && (
                            <span className="text-sm text-destructive">{errors.hazard_class}</span>
                        )}
                    </label>
                    <label className="grid gap-1">
                        <span>Processing fee per kg</span>
                        <input
                            required
                            type="number"
                            min="0"
                            step="0.01"
                            value={data.fee_per_kg}
                            onChange={(event) => setData('fee_per_kg', event.target.value)}
                            className="rounded-md border bg-background px-3 py-2"
                        />
                        {errors.fee_per_kg && (
                            <span className="text-sm text-destructive">{errors.fee_per_kg}</span>
                        )}
                    </label>
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(event) => setData('is_active', event.target.checked)}
                            className="size-4 rounded border"
                        />
                        <span>Category is active</span>
                    </label>
                    {errors.is_active && <span className="text-sm text-destructive">{errors.is_active}</span>}
                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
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