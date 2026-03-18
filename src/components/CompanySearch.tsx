"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Search, Building2, Globe, ArrowRight, Users, Calendar } from "lucide-react";

export interface CompanyResult {
  id: string;
  name: string;
  description: string;
  domain: string;
  industry: string;
  employees: number | null;
  founded: string | null;
  country: string;
  logo: string | null;
  favicon: string | null;
}

type InputMode = "website" | "describe";

interface Props {
  onSelect: (company: CompanyResult | null, customDomain: string) => void;
  onDescribeNeeds?: (description: string) => void;
}

export default function CompanySearch({ onSelect, onDescribeNeeds }: Props) {
  const [mode, setMode] = useState<InputMode>("website");
  const [query, setQuery] = useState("");
  const [description, setDescription] = useState("");
  const [results, setResults] = useState<CompanyResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<CompanyResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const searchCompanies = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/company?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.results || []);
      setShowDropdown(true);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (!selectedCompany) {
        searchCompanies(query);
      }
    }, 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, selectedCompany, searchCompanies]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSelect(company: CompanyResult) {
    setSelectedCompany(company);
    setQuery(company.name);
    setShowDropdown(false);
  }

  function handleSubmit() {
    if (selectedCompany) {
      const domain = selectedCompany.domain || selectedCompany.name.toLowerCase().replace(/\s+/g, "") + ".com";
      onSelect(selectedCompany, domain);
    } else if (query.length > 0) {
      const domain = query.includes(".")
        ? query
        : query.toLowerCase().replace(/\s+/g, "") + ".com";
      onSelect(null, domain);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      handleSubmit();
    }
  }

  function handleDescribeSubmit() {
    if (description.trim() && onDescribeNeeds) {
      onDescribeNeeds(description.trim());
    }
  }

  function formatEmployees(count: number): string {
    if (count >= 1000000) return `${(count / 1000000).toFixed(0)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
    return count.toString();
  }

  return (
    <div className="w-full max-w-2xl mx-auto relative">
      {/* Mode toggle */}
      <div className="flex items-center justify-center gap-1 mb-4 bg-neutral-100 rounded-xl p-1 max-w-sm mx-auto">
        <button
          onClick={() => setMode("website")}
          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            mode === "website"
              ? "bg-white text-neutral-900 shadow-sm"
              : "text-neutral-500 hover:text-neutral-700"
          }`}
        >
          I have a website
        </button>
        <button
          onClick={() => setMode("describe")}
          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            mode === "describe"
              ? "bg-white text-neutral-900 shadow-sm"
              : "text-neutral-500 hover:text-neutral-700"
          }`}
        >
          Describe what I need
        </button>
      </div>

      {/* Website mode */}
      {mode === "website" && (
        <>
          <div className="relative group">
            <div className="relative flex items-center bg-white rounded-2xl border border-neutral-200 shadow-lg shadow-neutral-200/50 overflow-hidden transition-shadow hover:shadow-xl">
              <div className="pl-5 text-neutral-400">
                <Search size={22} />
              </div>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedCompany(null);
                }}
                onKeyDown={handleKeyDown}
                onFocus={() => query.length >= 2 && results.length > 0 && setShowDropdown(true)}
                placeholder="Enter your company name or website..."
                className="w-full bg-transparent text-neutral-900 text-lg px-4 py-5 outline-none placeholder:text-neutral-400"
              />
              {loading && (
                <div className="mr-2">
                  <div className="w-5 h-5 border-2 border-neutral-200 border-t-neutral-500 rounded-full animate-spin" />
                </div>
              )}
              <button
                onClick={handleSubmit}
                disabled={!query}
                className="rainbow-border mr-3 px-6 py-3 bg-neutral-900 text-white rounded-xl font-medium flex items-center gap-2 hover:bg-neutral-800 transition-all duration-300 disabled:opacity-20 disabled:cursor-not-allowed whitespace-nowrap relative"
              >
                Analyze
                <ArrowRight size={18} />
              </button>
            </div>
          </div>

          {/* Dropdown */}
          {showDropdown && results.length > 0 && (
            <div
              ref={dropdownRef}
              className="absolute top-full left-0 right-0 mt-2 bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-xl z-50 animate-fade-up"
              style={{ top: "calc(100% - 28px)" }}
            >
              <div className="px-4 py-2 text-xs text-neutral-400 uppercase tracking-wider border-b border-neutral-100">
                Companies found via Wikidata
              </div>
              {results.map((company) => (
                <button
                  key={company.id}
                  onClick={() => handleSelect(company)}
                  className="w-full flex items-center gap-4 px-4 py-3 hover:bg-neutral-50 transition-all duration-200 text-left"
                >
                  <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center overflow-hidden shrink-0">
                    {company.favicon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={company.favicon} alt="" className="w-6 h-6" />
                    ) : (
                      <Building2 size={20} className="text-neutral-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-neutral-900 font-medium truncate">
                      {company.name}
                    </div>
                    <div className="text-sm text-neutral-400 flex items-center gap-2 flex-wrap">
                      {company.domain && (
                        <>
                          <Globe size={11} />
                          <span>{company.domain}</span>
                        </>
                      )}
                      {company.industry && (
                        <span className="text-neutral-500">&middot; {company.industry}</span>
                      )}
                      {company.employees && (
                        <span className="flex items-center gap-1 text-neutral-400">
                          <Users size={11} />
                          {formatEmployees(company.employees)}
                        </span>
                      )}
                      {company.founded && (
                        <span className="flex items-center gap-1 text-neutral-400">
                          <Calendar size={11} />
                          {company.founded}
                        </span>
                      )}
                    </div>
                    {company.description && (
                      <div className="text-xs text-neutral-400 truncate mt-0.5">
                        {company.description}
                      </div>
                    )}
                  </div>
                  {company.country && (
                    <span className="text-xs text-neutral-300 shrink-0">{company.country}</span>
                  )}
                </button>
              ))}
              <div className="px-4 py-2 border-t border-neutral-100">
                <button
                  onClick={handleSubmit}
                  className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
                >
                  Or analyze &quot;{query}&quot; as a custom website &rarr;
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-sm text-neutral-400 mt-4">
            Search any company globally — or enter any website URL
          </p>
        </>
      )}

      {/* Describe mode */}
      {mode === "describe" && (
        <>
          <div className="relative bg-white rounded-2xl border border-neutral-200 shadow-lg shadow-neutral-200/50 overflow-hidden transition-shadow hover:shadow-xl">
            <textarea
              ref={textareaRef}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleDescribeSubmit();
                }
              }}
              placeholder="Describe what you need...&#10;e.g. &quot;I need an automation that sends invoices when orders come in on Shopify&quot;&#10;e.g. &quot;My client needs a chatbot for their restaurant website&quot;"
              rows={4}
              className="w-full text-neutral-900 text-base px-6 pt-5 pb-3 outline-none placeholder:text-neutral-400 resize-none"
            />
            <div className="flex items-center justify-between px-5 pb-4">
              <span className="text-xs text-neutral-400">
                No website needed — just tell us what you need
              </span>
              <button
                onClick={handleDescribeSubmit}
                disabled={!description.trim()}
                className="rainbow-border px-6 py-3 bg-neutral-900 text-white rounded-xl font-medium flex items-center gap-2 hover:bg-neutral-800 transition-all duration-300 disabled:opacity-20 disabled:cursor-not-allowed whitespace-nowrap relative"
              >
                Continue
                <ArrowRight size={18} />
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-neutral-400 mt-4">
            For yourself, a client, or a project — we&apos;ll figure out the best solution together
          </p>
        </>
      )}
    </div>
  );
}
