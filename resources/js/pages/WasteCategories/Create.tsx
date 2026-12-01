import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type CategoryForm = {
    code: string;
    name: string;
    hazard_class: string;
    fee_per_kg: string;
    is_active: boolean;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Waste categories', href: route('waste-categories.index') },
    { title: 'Create', href: route('waste-categories.create') },
];

export default function Create() {
    const { data, setData, post, processing, errors } = useForm<CategoryForm>({
        code: '',
        name: '',
        hazard_class: '',
        fee_per_kg: '',
        is_active: true,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post(route('waste-categories.store'));
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create waste category" />
            <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
                <h1 className="text-2xl font-semibold">Create waste category</h1>
                <form onSubmit={submit} className="grid gap-4">
                    {(
                        [
                            ['code', 'Category code', 'text'],
                            ['name', 'Category name', 'text'],
                            ['hazard_class', 'Hazard class', 'text'],
                            ['fee_per_kg', 'Processing fee per kg', 'number'],
                        ] as const
                    ).map(([name, label, type]) => (
                        <label key={name} className="grid gap-1">
                            <span>{label}</span>
                            <input
                                required
                                type={type}
                                min={type === 'number' ? '0' : undefined}
                                step={type === 'number' ? '0.01' : undefined}
                                value={data[name]}
                                onChange={(event) => setData(name, event.target.value)}
                                className="rounded-md border bg-background px-3 py-2"
                            />
                            {errors[name] && (
                                <span className="text-sm text-destructive">{errors[name]}</span>
                            )}
                        </label>
                    ))}
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(event) => setData('is_active', event.target.checked)}
                            className="size-4 rounded border"
                        />
                        <span>Category is active</span>
                    </label>
                    {errors.is_active && (
                        <span className="text-sm text-destructive">{errors.is_active}</span>
                    )}
                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
                        >
                            {processing ? 'Saving...' : 'Save category'}
                        </button>
                        <Link href={route('waste-categories.index')} className="rounded-md border px-4 py-2">
                            Cancel
                        </Link>
                    </div>
                </form>
            </main>
        </AppLayout>
    );
}
