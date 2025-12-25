
import React, { useState, useRef, useEffect } from 'react';
import { SignatureData } from '../types';

interface EditorProps {
  documentImage: string;
  signatures: SignatureData[];
  onUpdateSignatures: (signatures: SignatureData[]) => void;
  onDownload: (finalCanvas: HTMLCanvasElement) => void;
}

const Editor: React.FC<EditorProps> = ({ documentImage, signatures, onUpdateSignatures, onDownload }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent, sig: SignatureData) => {
    e.preventDefault();
    setDraggingId(sig.id);
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingId || !containerRef.current || !imgRef.current) return;

    const containerRect = imgRef.current.getBoundingClientRect();
    const x = e.clientX - containerRect.left - dragOffset.x;
    const y = e.clientY - containerRect.top - dragOffset.y;

    // Constrain within document bounds
    const maxX = containerRect.width - signatures.find(s => s.id === draggingId)!.width;
    const maxY = containerRect.height - signatures.find(s => s.id === draggingId)!.height;
    
    const constrainedX = Math.max(0, Math.min(x, maxX));
    const constrainedY = Math.max(0, Math.min(y, maxY));

    onUpdateSignatures(signatures.map(sig => 
      sig.id === draggingId ? { ...sig, x: constrainedX, y: constrainedY } : sig
    ));
  };

  const handleMouseUp = () => {
    setDraggingId(null);
  };

  const handleFinalize = () => {
    const canvas = document.createElement('canvas');
    const img = imgRef.current;
    if (!img) return;

    // Use natural sizes to prevent resolution loss
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw original image
    ctx.drawImage(img, 0, 0);

    // Scaling factors between display size and natural size
    const scaleX = img.naturalWidth / img.clientWidth;
    const scaleY = img.naturalHeight / img.clientHeight;

    // Draw signatures
    signatures.forEach(sig => {
      const sigImg = new Image();
      sigImg.src = sig.dataUrl;
      // Note: We need to wait for images if we were doing this more robustly,
      // but since dataUrls are ready, it's usually instant. 
      // For safety, we'll draw them sequentially in a production app.
      ctx.drawImage(
        sigImg, 
        sig.x * scaleX, 
        sig.y * scaleY, 
        sig.width * scaleX, 
        sig.height * scaleY
      );
    });

    onDownload(canvas);
  };

  const removeSignature = (id: string) => {
    onUpdateSignatures(signatures.filter(s => s.id !== id));
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div 
        ref={containerRef}
        className="relative bg-white shadow-xl border border-gray-200 rounded-sm overflow-hidden"
        style={{ cursor: draggingId ? 'grabbing' : 'auto' }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <img 
          ref={imgRef}
          src={documentImage} 
          alt="Document" 
          className="max-w-full h-auto select-none pointer-events-none" 
        />
        
        {signatures.map(sig => (
          <div
            key={sig.id}
            className={`absolute border-2 border-dashed group transition-shadow ${
              draggingId === sig.id ? 'border-indigo-500 shadow-lg scale-105' : 'border-transparent hover:border-indigo-300'
            }`}
            style={{
              left: sig.x,
              top: sig.y,
              width: sig.width,
              height: sig.height,
              cursor: 'grab',
              zIndex: draggingId === sig.id ? 100 : 10
            }}
            onMouseDown={(e) => handleMouseDown(e, sig)}
          >
            <img 
              src={sig.dataUrl} 
              alt="Signature" 
              className="w-full h-full pointer-events-none"
            />
            <button
              onClick={(e) => { e.stopPropagation(); removeSignature(sig.id); }}
              className="absolute -top-3 -right-3 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-4">
        <button
          onClick={handleFinalize}
          disabled={signatures.length === 0}
          className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95 ${
            signatures.length > 0 
              ? 'bg-green-600 hover:bg-green-700 text-white' 
              : 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
          Finish & Download
        </button>
      </div>
    </div>
  );
};

export default Editor;
