"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ShippingArea, ShippingRate } from "@/lib/adapters/shipping/types";

interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: { code?: string; message?: string };
}

export function useShippingAreaSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ShippingArea[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      abortRef.current?.abort();
      setResults([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `/api/shipping/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        const body = (await res.json()) as ApiEnvelope<{
          areas: ShippingArea[];
          cached: boolean;
        }>;

        if (!res.ok || !body.ok || !body.data) {
          setResults([]);
          setError(
            body.error?.message ??
              "Gagal mencari kecamatan/kota tujuan. Silakan coba lagi."
          );
          return;
        }

        setResults(body.data.areas);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        setResults([]);
        setError("Tidak dapat terhubung ke layanan pencarian alamat.");
      } finally {
        setIsLoading(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
    };
  }, [query]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setQuery("");
    setResults([]);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    query,
    setQuery,
    results,
    isLoading,
    error,
    reset,
  };
}

export function useShippingRates(
  destinationSubdistrictId: string,
  weightGram: number
) {
  const [rates, setRates] = useState<ShippingRate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const refetch = useCallback(() => {
    setRefreshTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    const destId = destinationSubdistrictId.trim();
    if (!destId || weightGram <= 0) {
      setRates([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();

    async function fetchRates() {
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/shipping/rates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            destinationSubdistrictId: destId,
            weightGram,
          }),
          signal: controller.signal,
        });

        const body = (await res.json()) as ApiEnvelope<{
          rates: ShippingRate[];
          cached: boolean;
        }>;

        if (!res.ok || !body.ok || !body.data) {
          setRates([]);
          setError(
            body.error?.message ??
              "Gagal menghitung ongkos kirim. Silakan coba lagi."
          );
          return;
        }

        setRates(body.data.rates);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        setRates([]);
        setError("Tidak dapat terhubung ke layanan hitung ongkir.");
      } finally {
        setIsLoading(false);
      }
    }

    void fetchRates();

    return () => {
      controller.abort();
    };
  }, [destinationSubdistrictId, weightGram, refreshTick]);

  return {
    rates,
    isLoading,
    error,
    refetch,
  };
}
