import React, { useState } from 'react';
import { Download, Plus, Trash2, RefreshCw } from 'lucide-react';
import clsx from 'clsx';
import ApiKeyModal from './components/ApiKeyModal';
import ImageUploader from './components/ImageUploader';
import ProcessingView from './components/ProcessingView';
import ResultsTable from './components/ResultsTable';
import { processImageWithGemini } from './utils/geminiProcessor';
import { generateExcel } from './utils/excelGenerator';
import { initGoogleAuth, saveToGoogleSheets } from './utils/googleSheetsService';

function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('gemini_api_key') || '');
  const [selectedModel] = useState("gemini-2.0-flash-exp"); // Default fixed to 2.0 Flash
  const [images, setImages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [googleClientId, setGoogleClientId] = useState(localStorage.getItem('google_client_id') || '');

  React.useEffect(() => {
    if (googleClientId) {
      initGoogleAuth(googleClientId);
    }
  }, [googleClientId]);

  const handleGoogleSheetSave = async () => {
    if (!googleClientId) {
      const id = prompt("Please enter your Google Cloud OAuth 2.0 Client ID:");
      if (id) {
        setGoogleClientId(id);
        localStorage.setItem('google_client_id', id);
        initGoogleAuth(id);
      } else {
        return;
      }
    }

    try {
      await saveToGoogleSheets(currentData);
      alert("Success! Sheet created.");
    } catch (error) {
      alert("Error saving to Sheets: " + error.message);
      // If error suggests invalid client, maybe clear it?
      if (error.message.includes("init") || error.message.includes("Client")) {
        if (confirm("Client ID might be invalid. Clear it?")) {
          setGoogleClientId('');
          localStorage.removeItem('google_client_id');
        }
      }
    }
  };

  const handleUpload = (files) => {
    console.log("Files received:", files); // DEBUG
    const newImages = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: URL.createObjectURL(file),
      status: 'pending', // pending, processing, done, error
      data: null,
      error: null
    }));
    console.log("New images created:", newImages); // DEBUG
    setImages(prev => [...prev, ...newImages]);
  };

  const handleProcessAll = async () => {
    if (!apiKey) {
      alert("Please enter a valid API Key first.");
      return;
    }

    setIsProcessing(true);

    const imagesToProcess = images.filter(img => img.status === 'pending' || img.status === 'error');

    for (const img of imagesToProcess) {
      // Update status to processing
      setImages(prev => prev.map(p => p.id === img.id ? { ...p, status: 'processing', error: null } : p));

      try {
        const result = await processImageWithGemini(apiKey, img.file, selectedModel);

        // Update status to done with data
        setImages(prev => prev.map(p => p.id === img.id ? {
          ...p,
          status: 'done',
          data: result
        } : p));

      } catch (err) {
        console.error("Error processing " + img.file.name, err);
        setImages(prev => prev.map(p => p.id === img.id ? {
          ...p,
          status: 'error',
          error: err.message
        } : p));
      }
    }

    setIsProcessing(false);
  };

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to clear all data?")) {
      setImages([]);
    }
  };

  const currentData = images
    .filter(img => img.status === 'done' && img.data)
    .flatMap(img => {
      const date = img.data.date;
      return (img.data.items || []).flatMap(item => {
        const qty = parseInt(item.quantity) || 1;
        // Create an array of length 'qty' to repeat the row
        return Array.from({ length: qty }, () => ({
          code: item.code,
          description: item.description,
          date: date
        }));
      });
    });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <ApiKeyModal onSave={setApiKey} />

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-2 rounded-lg font-bold">MV</div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Motolandia Digitizer
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {/* Actions can go here */}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* State 1: No images */}
        {images.length === 0 && (
          <div className="max-w-2xl mx-auto mt-12">
            <ImageUploader onUpload={handleUpload} />
          </div>
        )}

        {/* State 2: Images loaded */}
        {images.length > 0 && (
          <div className="space-y-6">

            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-slate-700">Images ({images.length})</h2>
                <div className="h-4 w-px bg-slate-200 mx-2" />
                <button
                  onClick={() => document.getElementById('add-more-input').click()}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <Plus size={16} /> Add more
                </button>
                <input
                  id="add-more-input"
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUpload(Array.from(e.target.files))}
                />
              </div>

              <div className="flex items-center gap-3">
                {/* Model selector removed as per user request (only 2.0 Flash works) */}
                <button
                  onClick={handleClearAll}
                  className="text-slate-500 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors"
                  title="Clear all"
                >
                  <Trash2 size={20} />
                </button>

                <button
                  onClick={handleProcessAll}
                  disabled={isProcessing || images.every(i => i.status === 'done')}
                  className={clsx(
                    "px-4 py-2 rounded-lg font-semibold flex items-center gap-2 shadow-sm transition-all",
                    isProcessing || images.every(i => i.status === 'done')
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white hover:shadow-md"
                  )}
                >
                  {isProcessing ? <RefreshCw className="animate-spin" size={18} /> : null}
                  {isProcessing ? 'Processing...' : 'Process Images'}
                </button>
              </div>
            </div>

            {/* Grid of Images */}
            <ProcessingView images={images} />

            {/* Results Section */}
            {currentData.length > 0 && (
              <div className="space-y-4 pt-8 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-800">Extracted Data</h2>
                  <button
                    onClick={() => generateExcel(currentData)}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-lg font-semibold shadow-sm hover:shadow-md transition-all flex items-center gap-2"
                  >
                    <Download size={18} />
                    Download Excel
                  </button>
                  <button
                    onClick={handleGoogleSheetSave}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-semibold shadow-sm hover:shadow-md transition-all flex items-center gap-2"
                  >
                    <img src="https://www.gstatic.com/images/branding/product/1x/sheets_2020q4_48dp.png" alt="Sheets" className="w-5 h-5" />
                    Save to Sheets
                  </button>
                </div>
                <ResultsTable data={currentData} />
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
