"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getUserFacingErrorMessage } from "@/lib/api-client";

interface ResourcePanelProps<T> {
  title: string;
  description: string;
  load: () => Promise<T>;
  render: (value: T) => React.ReactNode;
}

export function ResourcePanel<T>({
  title,
  description,
  load,
  render,
}: ResourcePanelProps<T>) {
  const [value, setValue] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const reload = () => {
    setLoading(true);
    setError(null);
    load()
      .then(setValue)
      .catch((requestError) =>
        setError(
          getUserFacingErrorMessage(requestError, "The service could not be reached.")
        )
      )
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => load())
      .then((data) => {
        if (active) setValue(data);
      })
      .catch((requestError) => {
        if (active)
          setError(
            getUserFacingErrorMessage(requestError, "The service could not be reached.")
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // The caller supplies a request function; initial loading must happen once per panel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Card className="hover:shadow-clinical-2 overflow-hidden transition-shadow duration-300">
      <CardHeader className="flex-row items-start justify-between border-b border-[rgba(11,60,120,0.08)] dark:border-[#1E3046]">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription className="mt-2">{description}</CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={reload}
          disabled={loading}
          aria-label={`Refresh ${title}`}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </CardHeader>
      <CardContent className="pt-6">
        {loading && (
          <div className="flex min-h-16 items-center gap-2 text-sm text-[#737781]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading verified data...
          </div>
        )}
        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-[#fff1f0] p-4 text-sm text-[#BA1A1A] dark:bg-[#3b1717]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {value !== null && !loading && !error && render(value)}
      </CardContent>
    </Card>
  );
}
