
import React from 'react';
import { Head, Link, router } from '@inertiajs/react';

interface Generator {
    id: number;
    company_name: string;
    permit_number: string;
    created_at: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    generators: {
        data: Generator[];
        links: PaginationLink[];
        total: number;
    };
    filters: {
        search: string;
    };
}

export default function Index({ generators, filters }: Props) {
    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this generator?')) {
            router.delete(`/generators/${id}`);
        }
    };

    return (
        <>
            <Head title="Generator Management" />

            <div className="min-h-screen bg-gray-100 p-6">
                <div className="mx-auto max-w-7xl">

                    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">
                                Generator Management
                            </h1>
                            <p className="mt-1 text-sm text-gray-600">
                                Manage registered generator companies.
                            </p>
                        </div>

                        <Link
                            href="/generators/create"
                            className="rounded-lg bg-blue-600 px-5 py-2.5 text-center font-medium text-white hover:bg-blue-700"
                        >
                            + Add Generator
                        </Link>
                    </div>

                    <div className="mb-5 rounded-lg bg-white p-4 shadow-sm">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                router.get('/generators', {
                                    search: (e.currentTarget.elements.namedItem('search') as HTMLInputElement).value,
                                }, {
                                    preserveState: true,
                                    replace: true,
                                });
                            }}
                        >
                            <input
                                type="text"
                                name="search"
                                defaultValue={filters.search}
                                placeholder="Search company or permit number..."
                                className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
                            />
                        </form>
                    </div>

                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <div className="border-b p-4">
                            <h2 className="font-semibold text-gray-800">
                                Registered Generators ({generators.total})
                            </h2>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-600">
                                    <tr>
                                        <th className="px-6 py-3">Company Name</th>
                                        <th className="px-6 py-3">Permit Number</th>
                                        <th className="px-6 py-3">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-200">
                                    {generators.data.length > 0 ? (
                                        generators.data.map((generator) => (
                                            <tr key={generator.id}>
                                                <td className="px-6 py-4 font-medium text-gray-800">
                                                    {generator.company_name}
                                                </td>
                                                <td className="px-6 py-4 text-gray-600">
                                                    {generator.permit_number}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-wrap gap-3">
                                                        <Link
                                                            href={`/generators/${generator.id}`}
                                                            className="text-blue-600 hover:underline"
                                                        >
                                                            View
                                                        </Link>

                                                        <Link
                                                            href={`/generators/${generator.id}/edit`}
                                                            className="text-green-600 hover:underline"
                                                        >
                                                            Edit
                                                        </Link>

                                                        <button
                                                            onClick={() => handleDelete(generator.id)}
                                                            className="text-red-600 hover:underline"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={3} className="px-6 py-10 text-center text-gray-500">
                                                No generators found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-wrap gap-2 border-t p-4">
                            {generators.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    preserveScroll
                                    className={`rounded border px-3 py-1 text-sm ${
                                        link.active
                                            ? 'border-blue-600 bg-blue-600 text-white'
                                            : 'border-gray-300 text-gray-700'
                                    } ${!link.url ? 'pointer-events-none opacity-50' : ''}`}
                                >
                                    <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="mt-5">
                        <Link href="/dashboard" className="text-sm text-blue-600 hover:underline">
                            ← Back to Dashboard
                        </Link>
                    </div>

                </div>
            </div>
        </>
    );
}
