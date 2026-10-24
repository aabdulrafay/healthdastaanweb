import Link from "next/link";
import { FileQuestion, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { getTranslations } from "next-intl/server";

export default async function NotFoundPage() {
  const t = await getTranslations("notFound");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--surface)] p-4">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#00a896]/10 blur-3xl" />

      <Card
        accent="monitoring"
        className="shadow-clinical-2 relative w-full max-w-md text-center"
      >
        <CardHeader>
          <div className="mx-auto mb-2 flex items-center justify-center">
            <BrandEmblem size={44} />
          </div>
          <div className="mx-auto my-2 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-container-low)] text-[#006b5f]">
            <FileQuestion className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-extrabold tracking-tight text-[var(--on-surface)]">
            {t("title")}
          </CardTitle>
          <CardDescription className="text-xs text-[var(--on-surface-variant)]">
            {t("message")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/">
            <Button className="w-full gap-2 font-semibold">
              <ArrowLeft className="h-4 w-4" />
              <span>{t("backHome")}</span>
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
