
import { Head, Link, router } from '@inertiajs/react';
import {
    FileText,
    Building2,
    Recycle,
    ArrowUpRight,
    Leaf,
    ClipboardList,
    Plus,
    Eye,
    Pencil,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';

interface Manifest {
    id: number;
    waste_category?: { name: string } | null;
    pickup_date?: string;
    compliance_status: string;
}

interface Facility {
    id: number;
    name: string;
    permit_number: string;
    is_active: boolean;
}

interface DashboardProps {
    totalManifests: number;
    totalFacilities: number;
    totalCategories: number;
    recentManifests: Manifest[];
    recentFacilities: Facility[];
}

export default function Dashboard({
    totalManifests = 0,
    totalFacilities = 0,
    totalCategories = 0,
    recentManifests = [],
    recentFacilities = [],
}: DashboardProps) {
    const [deleteError, setDeleteError] = useState<string | null>(null);

    function deleteFacility(id: number) {
        if (!window.confirm('Are you sure you want to delete this facility?')) {
            return;
        }

        setDeleteError(null);
        router.delete(route('disposal-facilities.destroy', id), {
            preserveScroll: true,
            onError: (errors) => {
                setDeleteError(
                    errors.facility ?? 'The facility could not be deleted.',
                );
            },
        });
    }

    const stats = [
        {
            title: 'Total Manifests',
            value: totalManifests,
            icon: FileText,
            description: 'Recorded disposal manifests',
        },
        {
            title: 'Disposal Facilities',
            value: totalFacilities,
            icon: Building2,
            description: 'Registered facilities',
        },
        {
            title: 'Waste Categories',
            value: totalCategories,
            icon: Recycle,
            description: 'Available waste categories',
        },
    ];

    return (
        <>
            <Head title="Dashboard" />

            <div className="min-h-screen bg-gray-100 text-gray-900">
                <main className="mx-auto max-w-7xl p-6 lg:p-10">

                    {/* Header */}
                    <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-green-700">
                                <Leaf size={18} />
                                WASTE MANAGEMENT SYSTEM
                            </div>

                            <h1 className="text-3xl font-bold tracking-tight">
                                Dashboard
                            </h1>

                            <p className="mt-2 text-sm text-gray-500">
                                Hazardous Material Collection Tracker
                            </p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-sm">
                            <p className="text-xs text-gray-500">
                                System Status
                            </p>
                            <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-green-700">
                                <span className="h-2 w-2 rounded-full bg-green-500" />
                                System Active
                            </p>
                        </div>
                    </div>

                    {/* Statistics */}
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {stats.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.title}
                                    className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="rounded-lg bg-green-50 p-3 text-green-700">
                                            <Icon size={24} />
                                        </div>

                                        <ArrowUpRight
                                            size={20}
                                            className="text-gray-400"
                                        />
                                    </div>

                                    <p className="mt-5 text-sm font-medium text-gray-500">
                                        {stat.title}
                                    </p>

                                    <h2 className="mt-2 text-3xl font-bold">
                                        {stat.value}
                                    </h2>

                                    <p className="mt-2 text-xs text-gray-400">
                                        {stat.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    <nav aria-label="Management links" className="mt-6 flex flex-wrap gap-3">
                        <Link
                            href={route('disposal-facilities.index')}
                            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:border-green-600 hover:text-green-700"
                        >
                            Manage Disposal Facilities
                        </Link>
                        <Link
                            href={route('waste-categories.index')}
                            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:border-green-600 hover:text-green-700"
                        >
                            Manage Waste Categories
                        </Link>
                        <Link
                            href={route('disposal-manifests.index')}
                            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:border-green-600 hover:text-green-700"
                        >
                            Manage Disposal Manifests
                        </Link>
                    </nav>

                    <section className="mt-10 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-6">
                            <div>
                                <div className="flex items-center gap-2">
                                    <Building2 size={21} className="text-green-700" />
                                    <h2 className="text-lg font-bold">
                                        Disposal Facilities
                                    </h2>
                                </div>
                                <p className="mt-1 text-sm text-gray-500">
                                    View and manage registered facilities
                                </p>
                            </div>
                            <Link
                                href={route('disposal-facilities.create')}
                                className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
                            >
                                <Plus size={16} />
                                Add Facility
                            </Link>
                        </div>

                        {deleteError && (
                            <p role="alert" className="border-b border-red-100 bg-red-50 px-6 py-3 text-sm text-red-700">
                                {deleteError}
                            </p>
                        )}

                        {recentFacilities.length === 0 ? (
                            <div className="p-10 text-center">
                                <p className="font-medium text-gray-600">
                                    No disposal facilities found.
                                </p>
                                <p className="mt-1 text-sm text-gray-400">
                                    Add a facility to start managing records here.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-xs text-gray-500">
                                        <tr>
                                            <th className="px-6 py-4 font-semibold">Facility</th>
                                            <th className="px-6 py-4 font-semibold">Permit Number</th>
                                            <th className="px-6 py-4 font-semibold">Status</th>
                                            <th className="px-6 py-4 text-right font-semibold">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {recentFacilities.map((facility) => (
                                            <tr key={facility.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 font-semibold text-gray-800">
                                                    {facility.name}
                                                </td>
                                                <td className="px-6 py-4 text-gray-600">
                                                    {facility.permit_number}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${facility.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                                        {facility.is_active ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex justify-end gap-3">
                                                        <Link
                                                            href={route('disposal-facilities.show', facility.id)}
                                                            aria-label={`View ${facility.name}`}
                                                            className="text-gray-500 hover:text-green-700"
                                                        >
                                                            <Eye size={18} />
                                                        </Link>
                                                        <Link
                                                            href={route('disposal-facilities.edit', facility.id)}
                                                            aria-label={`Edit ${facility.name}`}
                                                            className="text-gray-500 hover:text-blue-700"
                                                        >
                                                            <Pencil size={18} />
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => deleteFacility(facility.id)}
                                                            aria-label={`Delete ${facility.name}`}
                                                            className="text-gray-500 hover:text-red-700"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="border-t border-gray-200 px-6 py-3 text-right">
                            <Link
                                href={route('disposal-facilities.index')}
                                className="text-sm font-semibold text-green-700 hover:text-green-800"
                            >
                                Manage all facilities
                            </Link>
                        </div>
                    </section>

                    {/* Recent Manifests */}
                    <section className="mt-10 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-6">
                            <div>
                                <div className="flex items-center gap-2">
                                    <ClipboardList
                                        size={21}
                                        className="text-green-700"
                                    />
                                    <h2 className="text-lg font-bold">
                                        Recent Disposal Manifests
                                    </h2>
                                </div>

                                <p className="mt-1 text-sm text-gray-500">
                                    Latest five recorded manifests
                                </p>
                            </div>

                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                {recentManifests.length} Records
                            </span>
                        </div>

                        {recentManifests.length === 0 ? (
                            <div className="p-12 text-center">
                                <FileText
                                    size={40}
                                    className="mx-auto mb-3 text-gray-300"
                                />
                                <p className="font-medium text-gray-600">
                                    No disposal manifests found.
                                </p>
                                <p className="mt-1 text-sm text-gray-400">
                                    Records will appear here once added.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-xs text-gray-500">
                                        <tr>
                                            <th className="px-6 py-4 font-semibold">Manifest</th>
                                            <th className="px-6 py-4 font-semibold">
                                                Waste Category
                                            </th>
                                            <th className="px-6 py-4 font-semibold">
                                                Pickup Date
                                            </th>
                                            <th className="px-6 py-4 font-semibold">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {recentManifests.map((manifest) => (
                                            <tr
                                                key={manifest.id}
                                                className="hover:bg-gray-50"
                                            >
                                                <td className="whitespace-nowrap px-6 py-4 font-semibold text-gray-800">
                                                    <Link
                                                        href={route('disposal-manifests.show', manifest.id)}
                                                        className="text-green-700 hover:underline"
                                                    >
                                                        #{manifest.id}
                                                    </Link>
                                                </td>

                                                <td className="px-6 py-4 text-gray-600">
                                                    {manifest.waste_category?.name ?? 'N/A'}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                                                    {manifest.pickup_date
                                                        ? String(manifest.pickup_date).slice(0, 10)
                                                        : 'N/A'}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                                                        {manifest.compliance_status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    {/* Footer */}
                    <footer className="mt-10 border-t border-gray-200 pt-6 text-center text-xs text-gray-400">
                        Waste Management Hazardous Material Collection Tracker
                        © {new Date().getFullYear()}
                    </footer>

                </main>
            </div>
        </>
    );
}
