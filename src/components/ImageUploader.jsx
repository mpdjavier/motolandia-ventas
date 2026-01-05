import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Image as ImageIcon } from 'lucide-react';
import clsx from 'clsx';

export default function ImageUploader({ onUpload }) {
    const onDrop = useCallback((acceptedFiles) => {
        if (acceptedFiles?.length > 0) {
            onUpload(acceptedFiles);
        }
    }, [onUpload]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.jpeg', '.jpg', '.png', '.webp']
        },
        multiple: true
    });

    return (
        <div
            {...getRootProps()}
            className={clsx(
                "border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ease-in-out",
                isDragActive
                    ? "border-blue-500 bg-blue-50 scale-[1.02]"
                    : "border-slate-300 hover:border-slate-400 hover:bg-slate-50"
            )}
        >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-4">
                <div className={clsx(
                    "p-4 rounded-full transition-colors",
                    isDragActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-500"
                )}>
                    {isDragActive ? <Upload size={32} /> : <ImageIcon size={32} />}
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-slate-700">
                        {isDragActive ? "Drop images here" : "Drag & drop sales logs"}
                    </h3>
                    <p className="text-slate-500 mt-1">
                        or click to browse files
                    </p>
                </div>
                <div className="text-xs text-slate-400">
                    Supports JPG, PNG, WebP
                </div>
            </div>
        </div>
    );
}
