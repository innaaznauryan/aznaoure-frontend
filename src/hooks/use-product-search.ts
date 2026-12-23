import { useEffect, useRef, useState } from "react";
import { Product } from "@/lib/products.ts";
import { searchProducts, getSearchQuota, SearchLimitError } from "@/api/products";
import { useTranslation } from "react-i18next";
import { toast } from "@/hooks/use-toast";

let limitNotificationShown = false;

export function useProductSearch(isAuthenticated: boolean, debounceMs = 700) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [semantic, setSemantic] = useState(true);
  const [semanticRemaining, setSemanticRemaining] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const showLimitNotification = () => {
    if (limitNotificationShown) return;
    limitNotificationShown = true;
    toast({ description: t("collections.smartSearchLimitReached") });
  };

  const switchToSimpleSearch = (remaining = 0) => {
    setSemantic(false);
    setSemanticRemaining(remaining);
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    getSearchQuota()
      .then((data) => {
        setSemanticRemaining(data.remaining);
        setSemantic(data.remaining > 0);
      })
      .catch(() => setSemanticRemaining(null));
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !query.trim()) {
      requestIdRef.current += 1;
      setSubmittedQuery("");
      setResults([]);
      setError(null);
      setLoading(false);
      return;
    }

    setError(null);

    const requestId = ++requestIdRef.current;
    const submittedValue = query.trim();
    const startedWithSmartSearch = semantic;

    const timeoutId = setTimeout(async () => {
      setSubmittedQuery(submittedValue);
      setLoading(true);

      try {
        const data = await searchProducts(submittedValue);
        if (requestId !== requestIdRef.current) return;
        setResults(data.results);
        setSemanticRemaining(data.semanticRemaining);

        const limitReached = !data.semantic
          || (typeof data.semanticRemaining === "number" && data.semanticRemaining <= 0);

        if (limitReached) {
          switchToSimpleSearch(data.semanticRemaining);
          if (startedWithSmartSearch) {
            showLimitNotification();
          }
        } else {
          setSemantic(true);
        }
      } catch (catchError) {
        if (requestId !== requestIdRef.current) return;
        if (catchError instanceof SearchLimitError) {
          switchToSimpleSearch();
          if (startedWithSmartSearch) {
            showLimitNotification();
          }
          setError(null);
        } else {
          setError(t("products.failedToFetch"));
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    }, debounceMs);

    return () => clearTimeout(timeoutId);
  }, [isAuthenticated, t, query, debounceMs]);

  return { query, setQuery, submittedQuery, results, semantic, semanticRemaining, loading, error };
}