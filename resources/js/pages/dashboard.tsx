
import React from 'react';
import { Head } from '@inertiajs/react';

interface DashboardProps {
    generatorCount: number;
    transporterCount: number;
    disposalManifestCount: number;
}

export default function Dashboard({
    generatorCount,
    transporterCount,
    disposalManifestCount,
}: DashboardProps) {

    const statistics = [
        {
            title: 'Total Generators',
            count: generatorCount,
            description: 'Registered waste generators',
            icon: '🏢',
            color: 'blue',
        },
        {
            title: 'Total Transporters',
            count: transporterCount,
            description: 'Registered waste transporters',
            icon: '🚛',
            color: 'emerald',
        },
        {
            title: 'Disposal Manifests',
            count: disposalManifestCount,
            description: 'Recorded disposal manifests',
            icon: '📄',
            color: 'purple',
        },
    ];

    return (
        <>
            <Head title="Dashboard" />

            <div className="min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8 dark:bg-gray-950">

                {/* Header */}
                <div className="mb-8">
                    <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                        Management Overview
                    </p>

                    <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                        Waste Management System
                    </h1>

                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                        Hazardous Material Collection Tracker
                    </p>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

                    {statistics.map((item) => (
                        <div
                            key={item.title}
                            className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
                        >
                            <div className="flex items-center justify-between">

                                <div>
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        {item.title}
                                    </p>

                                    <h2 className="mt-3 text-4xl font-bold text-gray-900 dark:text-white">
                                        {item.count}
                                    </h2>
                                </div>

                                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100 text-3xl dark:bg-gray-800">
                                    {item.icon}
                                </div>

                            </div>

                            <div className="mt-6 border-t border-gray-100 pt-4 dark:border-gray-800">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {item.description}
                                </p>
                            </div>
                        </div>
                    ))}

                </div>

                {/* System Information */}
                <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">

                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                        System Information
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                        This dashboard provides an overview of the Waste Management
                        Hazardous Material Collection Tracker. Monitor registered
                        generators, transporters, and disposal manifests in one place.
                    </p>

                    <div className="mt-5 flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-green-500"></span>

                        <span className="text-sm font-medium text-green-600 dark:text-green-400">
                            Dashboard Loaded
                        </span>
                    </div>

                </div>

            </div>
        </>
    );
}
