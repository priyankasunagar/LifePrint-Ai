import { useRef, useState } from 'react';
import { Fingerprint, ImagePlus, ScanFace, Upload, X } from 'lucide-react';
import { fileToDataURL } from '@/lib/biometric';

interface ImageUploadProps {
  type: 'face' | 'fingerprint';
  value?: string;
  onChange: (dataUrl: string) => void;
  label: string;
  hint?: string;
}

export function ImageUpload({ type, value, onChange, label, hint }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const Icon = type === 'face' ? ScanFace : Fingerprint;
  const accent = type === 'face' ? 'from-[#2679f4] to-[#4f98fb]' : 'from-[#1148c7] to-[#2679f4]';

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const url = await fileToDataURL(file);
    onChange(url);
  }

  return (
    <div>
      <label className="block text-sm font-semibold text-[var(--lp-ink-800)] mb-2">{label}</label>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files?.[0]); }}
        onClick={() => inputRef.current?.click()}
        className={`relative group rounded-2xl border-2 border-dashed transition cursor-pointer overflow-hidden ${
          dragging ? 'border-[var(--lp-blue-500)] bg-blue-50/60' : 'border-blue-200 bg-white/50 hover:border-[var(--lp-blue-400)] hover:bg-blue-50/30'
        }`}
      >
        {value ? (
          <div className="relative aspect-[4/3] sm:aspect-[16/10]">
            <img src={value} alt={label} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg glass-dark text-white text-xs font-medium">
                <Icon className="w-3.5 h-3.5" /> {type === 'face' ? 'Face captured' : 'Print captured'}
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); onChange(''); }}
                className="grid place-items-center w-7 h-7 rounded-lg glass-dark text-white hover:bg-red-500/80 transition"
                aria-label="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="aspect-[4/3] sm:aspect-[16/10] flex flex-col items-center justify-center gap-2 p-6 text-center">
            <span className={`grid place-items-center w-14 h-14 rounded-2xl bg-gradient-to-br ${accent} text-white shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform`}>
              {type === 'face' ? <ScanFace className="w-7 h-7" /> : <Fingerprint className="w-7 h-7" />}
            </span>
            <p className="text-sm font-semibold text-[var(--lp-ink-800)] flex items-center gap-1.5">
              <ImagePlus className="w-4 h-4" /> Click or drop image
            </p>
            <p className="text-xs text-[var(--lp-ink-700)]/60 max-w-xs">{hint ?? `Upload a clear ${type === 'face' ? 'frontal face' : 'fingerprint'} image`}</p>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}

export function ImageUploadCompact({ type, value, onChange, label }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const Icon = type === 'face' ? ScanFace : Fingerprint;

  async function handleFile(file: File | undefined) {
    if (!file || !file.type.startsWith('image/')) return;
    onChange(await fileToDataURL(file));
  }

  return (
    <div>
      <label className="block text-xs font-semibold text-[var(--lp-ink-700)] mb-1.5">{label}</label>
      <div
        onClick={() => inputRef.current?.click()}
        className="relative rounded-xl border-2 border-dashed border-blue-200 bg-white/50 hover:border-[var(--lp-blue-400)] transition cursor-pointer overflow-hidden h-28"
      >
        {value ? (
          <>
            <img src={value} alt={label} className="absolute inset-0 w-full h-full object-cover" />
            <button
              onClick={(e) => { e.stopPropagation(); onChange(''); }}
              className="absolute top-1.5 right-1.5 grid place-items-center w-6 h-6 rounded-lg bg-black/50 text-white hover:bg-red-500"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-[var(--lp-ink-700)]/60">
            <Icon className="w-6 h-6" />
            <span className="text-[11px] font-medium flex items-center gap-1"><Upload className="w-3 h-3" /> Upload</span>
          </div>
        )}
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
      </div>
    </div>
  );
}
