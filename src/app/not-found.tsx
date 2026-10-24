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
import { getTranslations } from "next-intl/server";

export default async function NotFoundPage() {
  const t = await getTranslations("notFound");

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md text-center shadow-md">
        <CardHeader>
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
            <FileQuestion className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900">
            {t("title")}
          </CardTitle>
          <CardDescription className="text-slate-600">{t("message")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/">
            <Button className="w-full gap-2">
              <ArrowLeft className="h-4 w-4" />
              <span>{t("backHome")}</span>
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
