import React from 'react';
import { Loader2, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import clsx from 'clsx';

export default function ProcessingView({ images }) {
    if (!images || images.length === 0) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {images.map((img) => (
                <div
                    key={img.id}
                    className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col"
                >
                    {/* Status Bar */}
                    <div className={clsx(
                        "h-1 w-full",
                        img.status === 'processing' && "bg-blue-500 animate-pulse",
                        img.status === 'done' && "bg-green-500",
                        img.status === 'error' && "bg-red-500",
                        img.status === 'pending' && "bg-slate-200"
                    )} />

                    <div className="p-4 flex gap-4">
                        {/* Thumbnail */}
                        <div className="w-16 h-16 bg-slate-100 rounded-lg flex-shrink-0 overflow-hidden">
                            {img.preview ? (
                                <img src={img.preview} alt="Sales Log" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                    <FileText size={20} />
                                </div>
                            )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium text-slate-700 truncate" title={img.file.name}>
                                    {img.file.name}
                                </span>
                                <StatusIcon status={img.status} />
                            </div>

                            <p className="text-xs text-slate-500">
                                {img.status === 'pending' && 'Waiting...'}
                                {img.status === 'processing' && 'Analyzing content...'}
                                {img.status === 'done' && `${img.data?.items?.length || 0} items found`}
                                {img.status === 'error' && (
                                    <span className="text-red-500 font-medium" title={img.error}>
                                        {img.error || 'Failed to process'}
                                    </span>
                                )}
                            </p>

                            {img.data?.date && (
                                <p className="text-xs font-semibold text-blue-600 mt-1">
                                    Date: {img.data.date}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

function StatusIcon({ status }) {
    switch (status) {
        case 'processing':
            return <Loader2 size={16} className="text-blue-500 animate-spin" />;
        case 'done':
            return <CheckCircle size={16} className="text-green-500" />;
        case 'error':
            return <AlertCircle size={16} className="text-red-500" />;
        default:
            return <div className="w-4 h-4 rounded-full border-2 border-slate-200" />;
    }
}
