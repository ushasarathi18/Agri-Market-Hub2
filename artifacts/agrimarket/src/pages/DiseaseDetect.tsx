import { useState, useRef } from "react";
import { Upload, Camera, Loader2, CheckCircle2, AlertTriangle, XCircle, Leaf } from "lucide-react";
import { api, type DiseaseResult } from "@/lib/api";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function DiseaseDetect() {
  const { lang, t } = useLang();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [result, setResult] = useState<DiseaseResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Please upload an image file", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setImagePreview(dataUrl);
      setImageBase64(dataUrl.split(",")[1]);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleAnalyze = async () => {
    if (!imageBase64) return;
    setLoading(true);
    try {
      const res = await api.detectDisease(imageBase64, lang);
      setResult(res);
    } catch (err) {
      toast({ title: "Analysis failed. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const healthColor = result ? (result.isHealthy ? "text-green-600" : result.severity === "severe" ? "text-red-600" : result.severity === "moderate" ? "text-orange-500" : "text-yellow-600") : "";
  const healthBg = result ? (result.isHealthy ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800" : result.severity === "severe" ? "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800" : "bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-800") : "";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-orange-500 to-red-500 py-12 px-4 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-5xl mb-4">🔬</div>
          <h1 className="text-3xl font-bold font-['Poppins'] mb-2">{t("disease")}</h1>
          <p className="text-white/90">Upload a photo of your plant, crop, vegetable or fruit leaf and our AI will instantly analyze it for diseases, nutrient deficiencies, or health conditions</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Upload section */}
          <div>
            <h2 className="font-semibold text-foreground mb-4">Upload Plant Image</h2>

            {/* Drop zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={`relative border-2 border-dashed rounded-2xl cursor-pointer transition-all flex flex-col items-center justify-center p-8 min-h-64 ${dragging ? "border-primary bg-primary/5" : imagePreview ? "border-border" : "border-border hover:border-primary hover:bg-accent/50"}`}
              data-testid="dropzone-image"
            >
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} data-testid="input-image-upload" />

              {imagePreview ? (
                <img src={imagePreview} alt="Upload" className="w-full h-56 object-contain rounded-xl" />
              ) : (
                <div className="text-center">
                  <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Upload className="w-8 h-8 text-orange-500" />
                  </div>
                  <p className="font-medium text-foreground mb-1">Drag & drop or click to upload</p>
                  <p className="text-sm text-muted-foreground">Supports JPG, PNG, WEBP</p>
                  <p className="text-xs text-muted-foreground mt-2">Take a clear photo of the affected leaf or fruit</p>
                </div>
              )}
            </div>

            {imagePreview && (
              <div className="mt-4 flex gap-3">
                <Button onClick={handleAnalyze} disabled={loading} className="flex-1 gap-2 bg-orange-500 hover:bg-orange-600" data-testid="button-analyze">
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</> : <><Camera className="w-4 h-4" /> Analyze Plant</>}
                </Button>
                <Button variant="outline" onClick={() => { setImagePreview(null); setImageBase64(null); setResult(null); }}>Clear</Button>
              </div>
            )}

            {/* Tips */}
            <div className="mt-6 bg-card rounded-xl border border-card-border p-4">
              <h3 className="font-semibold text-foreground text-sm mb-3 flex items-center gap-2"><Leaf className="w-4 h-4 text-primary" /> Tips for best results</h3>
              <ul className="space-y-2 text-xs text-muted-foreground">
                {[
                  "Use clear, well-lit photos",
                  "Focus on the affected area",
                  "Include both healthy and diseased parts",
                  "Avoid blurry or dark images",
                  "Upload a single leaf or fruit",
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2"><span className="text-primary">•</span>{tip}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Results section */}
          <div>
            {loading ? (
              <div className="bg-card rounded-2xl border border-card-border p-8 text-center min-h-64 flex flex-col items-center justify-center">
                <div className="relative mb-4">
                  <div className="w-20 h-20 rounded-full border-4 border-orange-100 dark:border-orange-900/30 flex items-center justify-center">
                    <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
                  </div>
                </div>
                <p className="font-semibold text-foreground mb-1">Analyzing your plant...</p>
                <p className="text-sm text-muted-foreground">AI is examining the image for diseases and health conditions</p>
              </div>
            ) : result ? (
              <div className="space-y-4">
                {/* Health status */}
                <div className={`rounded-2xl border p-5 ${healthBg}`}>
                  <div className="flex items-center gap-3 mb-3">
                    {result.isHealthy ? (
                      <CheckCircle2 className="w-8 h-8 text-green-600 shrink-0" />
                    ) : result.severity === "severe" ? (
                      <XCircle className="w-8 h-8 text-red-600 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-8 h-8 text-orange-500 shrink-0" />
                    )}
                    <div>
                      <h3 className={`font-bold text-lg ${healthColor}`}>{result.isHealthy ? "✅ Plant is Healthy!" : `⚠️ Disease Detected`}</h3>
                      <p className="text-sm text-muted-foreground">{result.detected}</p>
                    </div>
                  </div>

                  {/* Health bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Plant Health</span>
                      <span className={`font-bold ${healthColor}`}>{result.healthPercent}%</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${result.healthPercent >= 80 ? "bg-green-500" : result.healthPercent >= 60 ? "bg-yellow-500" : result.healthPercent >= 40 ? "bg-orange-500" : "bg-red-500"}`}
                        style={{ width: `${result.healthPercent}%` }}
                      />
                    </div>
                  </div>

                  {!result.isHealthy && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Condition:</span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${healthColor} ${result.isHealthy ? "bg-green-100 dark:bg-green-900/30" : "bg-red-100 dark:bg-red-900/30"}`}>
                        {result.condition}
                      </span>
                      <span className={`text-xs font-medium capitalize px-2 py-0.5 rounded-full ${result.severity === "severe" ? "bg-red-100 dark:bg-red-900/30 text-red-700" : result.severity === "moderate" ? "bg-orange-100 dark:bg-orange-900/30 text-orange-700" : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700"}`}>
                        {result.severity} severity
                      </span>
                    </div>
                  )}
                </div>

                {/* Solution */}
                <div className="bg-card rounded-xl border border-card-border p-4">
                  <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    💊 {result.isHealthy ? "Care Recommendations" : "Treatment Solution"}
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{result.solution}</p>
                </div>

                {/* Tips */}
                <div className="bg-card rounded-xl border border-card-border p-4">
                  <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">💡 Additional Tips</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{result.additionalTips}</p>
                </div>

                <Button variant="outline" className="w-full" onClick={() => { setImagePreview(null); setImageBase64(null); setResult(null); }} data-testid="button-analyze-another">
                  Analyze Another Plant
                </Button>
              </div>
            ) : (
              <div className="bg-card rounded-2xl border border-card-border p-8 text-center min-h-64 flex flex-col items-center justify-center">
                <div className="text-5xl mb-4">🌿</div>
                <h3 className="font-semibold text-foreground mb-2">Ready to Analyze</h3>
                <p className="text-sm text-muted-foreground">Upload a plant photo and click "Analyze Plant" to get an instant AI diagnosis</p>
                <div className="mt-6 grid grid-cols-3 gap-3 w-full">
                  {["Tomato Blight", "Powdery Mildew", "Leaf Curl"].map((d) => (
                    <div key={d} className="bg-accent/50 rounded-xl p-3 text-center">
                      <p className="text-xs font-medium text-foreground">{d}</p>
                      <p className="text-xs text-muted-foreground">detectable</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
