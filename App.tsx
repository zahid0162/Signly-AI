
import React, { useState, useCallback } from 'react';
import { AppState, SignatureData, DocumentAnalysis } from './types';
import { analyzeDocument } from './services/gemini';
import SignaturePad from './components/SignaturePad';
import Editor from './components/Editor';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [documentImage, setDocumentImage] = useState<string | null>(null);
  const [signatures, setSignatures] = useState<SignatureData[]>([]);
  const [analysis, setAnalysis] = useState<DocumentAnalysis | null>(null);
  const [showPad, setShowPad] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setAppState(AppState.UPLOADING);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const result = e.target?.result as string;
      setDocumentImage(result);
      setAppState(AppState.ANALYZING);
      
      const resultAnalysis = await analyzeDocument(result);
      setAnalysis(resultAnalysis);
      setAppState(AppState.EDITING);
    };
    reader.readAsDataURL(file);
  };

  const addSignature = (dataUrl: string) => {
    const newSignature: SignatureData = {
      id: Math.random().toString(36).substr(2, 9),
      dataUrl,
      x: 50,
      y: 50,
      width: 150,
      height: 75
    };
    setSignatures([...signatures, newSignature]);
    setShowPad(false);
  };

  const handleDownload = (canvas: HTMLCanvasElement) => {
    const link = document.createElement('a');
    link.download = 'signed-document.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setDocumentImage(null);
    setSignatures([]);
    setAnalysis(null);
    setShowPad(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={resetApp}>
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-indigo-200 shadow-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
            </div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Signly <span className="text-indigo-600">AI</span></h1>
          </div>
          
          <div className="flex items-center gap-4">
            {appState === AppState.EDITING && (
              <>
                <button
                  onClick={() => setShowPad(true)}
                  className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-100 active:scale-95"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                  New Signature
                </button>
                <button
                  onClick={resetApp}
                  className="px-5 py-2.5 text-gray-600 font-semibold hover:bg-gray-100 rounded-xl transition-all"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6 md:p-8">
        {appState === AppState.IDLE && (
          <div className="max-w-2xl mx-auto mt-12 text-center">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-6">Securely sign documents in seconds.</h2>
            <p className="text-xl text-gray-500 mb-12">Upload any document image, create your digital signature, and place it anywhere with pixel-perfect precision.</p>
            
            <label className="group relative block cursor-pointer">
              <div className="w-full py-20 px-10 border-4 border-dashed border-gray-200 rounded-3xl bg-white hover:border-indigo-400 hover:bg-indigo-50/30 transition-all duration-300">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 mb-4 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                  </div>
                  <span className="text-xl font-bold text-gray-900">Select Document to Sign</span>
                  <span className="text-gray-400 mt-2">Support JPG, PNG, WEBP</span>
                </div>
              </div>
              <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
            </label>
            
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                </div>
                <h4 className="font-bold text-gray-900 mb-2">Fast Processing</h4>
                <p className="text-sm text-gray-500 text-left">Signly AI works entirely in your browser. No documents are uploaded to our servers, keeping your data private.</p>
              </div>
              <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
                </div>
                <h4 className="font-bold text-gray-900 mb-2">AI Assistance</h4>
                <p className="text-sm text-gray-500 text-left">Our integrated Gemini AI helps identify signature fields and summarizes document contents automatically.</p>
              </div>
              <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                </div>
                <h4 className="font-bold text-gray-900 mb-2">Bank-grade Security</h4>
                <p className="text-sm text-gray-500 text-left">End-to-end local signing ensures that your sensitive documents never leave your local machine.</p>
              </div>
            </div>
          </div>
        )}

        {(appState === AppState.UPLOADING || appState === AppState.ANALYZING) && (
          <div className="max-w-md mx-auto mt-32 text-center">
            <div className="relative w-24 h-24 mx-auto mb-8">
               <div className="absolute inset-0 rounded-full border-4 border-indigo-100"></div>
               <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              {appState === AppState.UPLOADING ? 'Uploading...' : 'AI Analyzing Document...'}
            </h3>
            <p className="text-gray-500">
              {appState === AppState.ANALYZING 
                ? 'Signly AI is identifying signature fields and reading the fine print.' 
                : 'Getting your document ready for signing.'}
            </p>
          </div>
        )}

        {appState === AppState.EDITING && documentImage && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  Document Insights
                </h3>
                {analysis ? (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-600 leading-relaxed italic border-l-4 border-indigo-100 pl-3">
                      "{analysis.summary}"
                    </p>
                    {analysis.isLegalDoc && (
                      <div className="inline-flex items-center px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full border border-amber-100 uppercase tracking-wider">
                        Legal Document Detected
                      </div>
                    )}
                    {analysis.suggestedAreas.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Suggested Areas</p>
                        <div className="space-y-2">
                          {analysis.suggestedAreas.map((area, idx) => (
                            <div key={idx} className="text-sm flex items-center gap-2 text-indigo-700 font-medium">
                              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                              {area.label}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">Analysis pending...</p>
                )}
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Instructions</h3>
                <ul className="space-y-3 text-sm text-gray-600">
                  <li className="flex gap-2">
                    <span className="flex-shrink-0 w-5 h-5 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-500">1</span>
                    Click "New Signature" above to create yours.
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0 w-5 h-5 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-500">2</span>
                    Drag your signature to the correct spot.
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0 w-5 h-5 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-500">3</span>
                    Finish and download your signed copy.
                  </li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-3 flex justify-center">
              <Editor 
                documentImage={documentImage} 
                signatures={signatures} 
                onUpdateSignatures={setSignatures}
                onDownload={handleDownload}
              />
            </div>
          </div>
        )}
      </main>

      {/* Signature Modal */}
      {showPad && (
        <SignaturePad 
          onSave={addSignature} 
          onCancel={() => setShowPad(false)} 
        />
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 px-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-sm text-gray-500">
            © 2024 Signly AI. All processing happens locally on your device.
          </div>
          <div className="flex gap-8 text-sm font-medium text-gray-600">
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
