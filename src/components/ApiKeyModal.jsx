import React, { useState, useEffect } from 'react';
import { Key, ExternalLink } from 'lucide-react';

export default function ApiKeyModal({ onSave }) {
    const [isOpen, setIsOpen] = useState(false);
    const [apiKey, setApiKey] = useState('');

    useEffect(() => {
        const storedKey = localStorage.getItem('gemini_api_key');
        if (!storedKey) {
            setIsOpen(true);
        } else {
            onSave(storedKey);
        }
    }, [onSave]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (apiKey.trim()) {
            localStorage.setItem('gemini_api_key', apiKey.trim());
            onSave(apiKey.trim());
            setIsOpen(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                        <Key size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">API Key Required</h2>
                        <p className="text-sm text-slate-500">Google Gemini API</p>
                    </div>
                </div>

                <p className="text-slate-600 mb-6">
                    To process handwritten notes, this app uses Google's Gemini API.
                    Your key is stored locally in your browser and never sent to our servers.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Enter your Gemini API Key
                        </label>
                        <input
                            type="password"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            placeholder="AIzaSy..."
                            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                        Save API Key
                    </button>
                </form>

                <div className="mt-4 pt-4 border-t border-slate-100 text-center">
                    <a
                        href="https://aistudio.google.com/app/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 font-medium"
                    >
                        Get a free API Key <ExternalLink size={14} />
                    </a>
                </div>
            </div>
        </div>
    );
}
