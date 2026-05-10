import { useEffect, useState } from "react";
import { ExternalLink, Phone, FileText, Calendar, Building2, Search } from "lucide-react";
import { api, type Scheme } from "@/lib/api";
import { useLang } from "@/contexts/LanguageContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Schemes() {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Scheme | null>(null);
  const { lang, t } = useLang();

  useEffect(() => {
    api.schemes().then(setSchemes).catch(() => setSchemes([])).finally(() => setLoading(false));
  }, []);

  const filtered = schemes.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.description.toLowerCase().includes(search.toLowerCase()) ||
    s.ministry.toLowerCase().includes(search.toLowerCase())
  );

  const getSchemeName = (s: Scheme) => (lang === "hi" && s.nameHi ? s.nameHi : lang === "kn" && s.nameKn ? s.nameKn : s.name);
  const getSchemeDesc = (s: Scheme) => (lang === "hi" && s.descriptionHi ? s.descriptionHi : lang === "kn" && s.descriptionKn ? s.descriptionKn : s.description);

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-br from-blue-600 to-indigo-600 py-12 px-4 text-white">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold font-['Poppins'] mb-2">🏛️ {t("schemes")}</h1>
          <p className="text-white/80 mb-6">Government agricultural schemes and subsidies for Indian farmers</p>
          <div className="relative max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
            <Input
              placeholder="Search schemes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-white/15 border-white/30 text-white placeholder:text-white/60 focus:bg-white/20"
              data-testid="input-scheme-search"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Schemes list */}
          <div className="lg:col-span-1 space-y-3">
            <p className="text-sm text-muted-foreground font-medium">{filtered.length} schemes available</p>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => <div key={i} className="bg-card rounded-xl border border-card-border h-28 animate-pulse" />)
            ) : filtered.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelected(s)}
                className={`w-full text-left bg-card rounded-xl border p-4 hover:shadow-md transition-all ${selected?.id === s.id ? "border-primary ring-2 ring-primary/20" : "border-card-border hover:border-primary/50"}`}
                data-testid={`button-scheme-${s.id}`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-bold text-sm text-foreground">{getSchemeName(s)}</h3>
                  {s.launchYear && <Badge variant="outline" className="text-xs shrink-0">{s.launchYear}</Badge>}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{getSchemeDesc(s)}</p>
                <div className="mt-2 flex items-center gap-1 text-xs text-primary">
                  <Building2 className="w-3 h-3" />
                  <span className="truncate">{s.ministry.split(" ").slice(0, 4).join(" ")}</span>
                </div>
              </button>
            ))}
            {!loading && filtered.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>No schemes found</p>
                <Button variant="ghost" size="sm" onClick={() => setSearch("")} className="mt-2">Clear search</Button>
              </div>
            )}
          </div>

          {/* Scheme detail */}
          <div className="lg:col-span-2">
            {selected ? (
              <div className="bg-card rounded-xl border border-card-border overflow-hidden sticky top-20">
                <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-6 text-white">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold mb-1">{getSchemeName(selected)}</h2>
                      {selected.nameHi && lang !== "hi" && <p className="text-white/80 text-sm">{selected.nameHi}</p>}
                      {selected.launchYear && <Badge className="mt-2 bg-white/20 text-white border-white/30">Since {selected.launchYear}</Badge>}
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  <div>
                    <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2"><FileText className="w-4 h-4 text-blue-500" /> About</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{getSchemeDesc(selected)}</p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="bg-green-50 dark:bg-green-950/20 rounded-xl p-4">
                      <h4 className="font-semibold text-green-700 dark:text-green-400 text-sm mb-2">✅ Benefits</h4>
                      <p className="text-sm text-foreground">{selected.benefits}</p>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-950/20 rounded-xl p-4">
                      <h4 className="font-semibold text-blue-700 dark:text-blue-400 text-sm mb-2">👤 Eligibility</h4>
                      <p className="text-sm text-foreground">{selected.eligibility}</p>
                    </div>
                  </div>

                  <div className="bg-amber-50 dark:bg-amber-950/20 rounded-xl p-4">
                    <h4 className="font-semibold text-amber-700 dark:text-amber-400 text-sm mb-2">📄 Documents Required</h4>
                    <p className="text-sm text-foreground">{selected.documentRequired}</p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 bg-card border border-border rounded-xl p-3">
                      <Phone className="w-4 h-4 text-primary shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Helpline</p>
                        <p className="font-bold text-primary">{selected.helplineNumber}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-card border border-border rounded-xl p-3">
                      <Building2 className="w-4 h-4 text-primary shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Ministry</p>
                        <p className="text-xs font-medium text-foreground">{selected.ministry}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {selected.applyLink && (
                      <Button asChild className="gap-2" data-testid="button-apply-scheme">
                        <a href={selected.applyLink} target="_blank" rel="noopener noreferrer">
                          Apply Online <ExternalLink className="w-4 h-4" />
                        </a>
                      </Button>
                    )}
                    {selected.website && (
                      <Button variant="outline" asChild className="gap-2">
                        <a href={selected.website} target="_blank" rel="noopener noreferrer">
                          Visit Website <ExternalLink className="w-4 h-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-card rounded-xl border border-card-border p-12 text-center">
                <div className="text-6xl mb-4">🏛️</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Select a scheme</h3>
                <p className="text-muted-foreground text-sm">Click on any scheme from the left to view full details, eligibility, and how to apply.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
