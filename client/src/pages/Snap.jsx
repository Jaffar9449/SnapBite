import { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, RotateCcw, Sparkles, ShieldCheck } from 'lucide-react';
import { resizeImageToDataUrl } from '../utils/imageResize';
import { analyzeFood } from '../services/api';
import { useToast } from '../components/Toast';
import { SnapSkeleton } from '../components/SkeletonCard';
import MacroBar from '../components/MacroBar';

function useCountUp(target, durationMs = 450) {
  const [displayValue, setDisplayValue] = useState(target || 0);

  useEffect(() => {
    const end = Number(target) || 0;
    if (end <= 0) {
      setDisplayValue(0);
      return undefined;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayValue(end);
      return undefined;
    }

    let frameId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - (1 - progress) ** 3;
      setDisplayValue(Math.round(end * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [target, durationMs]);

  return displayValue;
}

export default function Snap() {
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const { showToast } = useToast();

  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [result, setResult] = useState(null);
  const [isMock, setIsMock] = useState(false);

  const animatedCalories = useCountUp(result?.calories ?? 0);

  const resetInputs = () => {
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setPreparing(true);
    setResult(null);
    setIsMock(false);

    try {
      const resizedDataUrl = await resizeImageToDataUrl(file, {
        maxDimension: 1024,
        quality: 0.82,
      });
      setPreviewUrl(resizedDataUrl);
    } catch (error) {
      showToast(error.message || 'Could not process the selected photo.', 'error');
      setPreviewUrl('');
    } finally {
      setPreparing(false);
      resetInputs();
    }
  };

  const handleAnalyze = async () => {
    if (!previewUrl || loading) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await analyzeFood(previewUrl);
      setResult(response.data);
      setIsMock(response.isMock);
    } catch (error) {
      showToast(error.message || 'Unable to analyze this image right now.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleScanAnother = () => {
    setPreviewUrl('');
    setResult(null);
    setIsMock(false);
    setLoading(false);
    resetInputs();
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Snap &amp; Know
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Take a photo or choose one from your gallery to estimate calories and macros.
        </p>
      </div>

      {/* Hidden inputs: camera capture + gallery upload */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Take food photo with camera"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload food photo from gallery"
      />

      {!previewUrl && !loading && !result && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 shadow-soft p-6 sm:p-10 text-center space-y-6 animate-scale-in">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-accent-soft border border-accent-border flex items-center justify-center text-accent animate-soft-pulse will-change-transform">
            <Camera className="w-7 h-7 stroke-[1.8]" />
          </div>

          <div className="space-y-1.5 max-w-sm mx-auto">
            <p className="text-base font-semibold text-slate-900">
              {preparing ? 'Optimizing image...' : 'Add a photo of your meal'}
            </p>
            <p className="text-xs sm:text-sm text-slate-500">
              Photos are automatically resized client-side before analysis (max 5MB).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
            <button
              type="button"
              disabled={preparing}
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-accent hover:bg-accent-hover active:scale-[0.97] text-white font-semibold text-sm transition-all duration-150 shadow-sm disabled:opacity-60"
            >
              <Camera className="w-4 h-4" />
              <span>Take Photo</span>
            </button>

            <button
              type="button"
              disabled={preparing}
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 active:scale-[0.97] text-slate-700 font-semibold text-sm border border-slate-200 transition-all duration-150 disabled:opacity-60"
            >
              <ImagePlus className="w-4 h-4 text-slate-500" />
              <span>Upload from Gallery</span>
            </button>
          </div>
        </div>
      )}

      {previewUrl && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-soft overflow-hidden animate-scale-in">
          <div className="relative bg-slate-100 aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden">
            <img
              src={previewUrl}
              alt="Selected meal preview"
              className="w-full h-full object-cover"
            />

            {/* Lightweight GPU-only scan beam while analyzing */}
            {loading && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-slate-900/10"
              >
                <div className="w-full h-full animate-scan-sweep will-change-transform">
                  <div className="h-0.5 w-full bg-accent shadow-[0_0_10px_rgba(34,197,94,0.7)]" />
                </div>
              </div>
            )}
          </div>

          {!result && !loading && (
            <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex-1 sm:flex-initial px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 active:scale-[0.97] transition-all duration-150"
                >
                  Retake
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="flex-1 sm:flex-initial px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 active:scale-[0.97] transition-all duration-150"
                >
                  Choose another
                </button>
              </div>

              <button
                type="button"
                onClick={handleAnalyze}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover active:scale-[0.97] text-white font-semibold text-sm transition-all duration-150 shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span>Analyze Food</span>
              </button>
            </div>
          )}
        </div>
      )}

      {loading && <SnapSkeleton />}

      {result && !loading && (
        <section
          aria-label="Nutrition breakdown"
          className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-5 sm:p-7 space-y-6 animate-fade-up"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {result.dishName}
                </h2>
                {isMock && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500">
                    Demo fallback
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-500">Estimated serving: {result.servingSize}</p>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-soft border border-accent-border text-emerald-800 text-xs font-semibold animate-scale-in">
              <ShieldCheck className="w-4 h-4 text-accent" />
              <span>Health Score {result.healthScore}/10</span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 sm:p-5 flex items-baseline justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Energy
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {animatedCalories}
                </span>
                <span className="text-base font-medium text-slate-500">kcal</span>
              </div>
            </div>
          </div>

          <div className="space-y-3.5">
            <MacroBar label="Protein" value={result.protein_g} max={60} delayMs={0} />
            <MacroBar label="Carbs" value={result.carbs_g} max={90} delayMs={60} />
            <MacroBar label="Fat" value={result.fat_g} max={50} delayMs={120} />
            <MacroBar label="Fiber" value={result.fiber_g} max={25} muted delayMs={180} />
            <MacroBar label="Sugar" value={result.sugar_g} max={35} muted delayMs={240} />
          </div>

          {result.tip && (
            <div className="rounded-xl bg-accent-soft/70 border border-accent-border px-4 py-3.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1">
                Nutrition Tip
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">{result.tip}</p>
            </div>
          )}

          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={handleScanAnother}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.97] text-white font-semibold text-sm transition-all duration-150"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Scan another</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
