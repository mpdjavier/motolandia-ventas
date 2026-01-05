import React from 'react';

export default function ResultsTable({ data }) {
    if (!data || data.length === 0) return null;

    return (
        <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-sm bg-white">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                        <th className="px-4 py-3 font-semibold text-slate-700 w-32">Article Code</th>
                        <th className="px-4 py-3 font-semibold text-slate-700">Description</th>
                        <th className="px-4 py-3 font-semibold text-slate-700 w-32">Date</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {data.map((row, index) => (
                        <tr key={`${row.code}-${index}`} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 font-mono text-slate-600">
                                {row.code || '-'}
                            </td>
                            <td className="px-4 py-3 text-slate-800">
                                {row.description || 'Unknown Item'}
                            </td>
                            <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                                {row.date || '-'}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
