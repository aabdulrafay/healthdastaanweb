"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Layers, Stethoscope } from "lucide-react";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { FormField } from "@/components/ui/auth-fields";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  PageHeader,
} from "@/components/ui/states";
import { useAlert } from "@/components/ui/alert-system";
import { getUserFacingErrorMessage } from "@/lib/api-client";
import { orgService } from "@/features/org/org-service";
import type { Department, OrgServiceItem } from "@/features/org/org-contracts";

export default function OrganizationDepartmentsPage() {
  const locale = useLocale();
  const isUr = locale === "ur";
  const { success } = useAlert();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [services, setServices] = useState<OrgServiceItem[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [deptModal, setDeptModal] = useState(false);
  const [deptName, setDeptName] = useState("");
  const [deptCode, setDeptCode] = useState("");

  const [svcModal, setSvcModal] = useState(false);
  const [svcName, setSvcName] = useState("");
  const [svcDeptId, setSvcDeptId] = useState("");
  const [svcFee, setSvcFee] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dRes, sRes] = await Promise.all([
        orgService.listDepartments(page, limit),
        orgService.listServices(1, 50),
      ]);
      setDepartments(dRes.data);
      setTotal(dRes.meta.total);
      setTotalPages(dRes.meta.totalPages);
      setServices(sRes.data);
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(id);
  }, [loadAll]);

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await orgService.createDepartment({
        name: deptName.trim(),
        code: deptCode.trim() || undefined,
      });
      setDeptModal(false);
      setDeptName("");
      setDeptCode("");
      await loadAll();
      success(isUr ? "شعبہ بن گیا۔" : "Department created.");
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    }
  };

  const handleCreateSvc = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await orgService.createService({
        name: svcName.trim(),
        departmentId: svcDeptId || undefined,
        feeAmount: svcFee ? Number(svcFee) : undefined,
      });
      setSvcModal(false);
      setSvcName("");
      setSvcDeptId("");
      setSvcFee("");
      await loadAll();
      success(isUr ? "سروس شامل ہو گئی۔" : "Service added.");
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isUr ? "شعبہ جات اور خدمات" : "Departments & Services"}
        description={
          isUr
            ? "کلینک یا ہسپتال کے شعبہ جات اور طبی خدمات بنائیں اور منظم کریں۔"
            : "Create and manage facility departments and clinical services."
        }
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSvcModal(true)}
              className="min-h-hd-target gap-2"
            >
              <Plus className="h-4 w-4" />
              {isUr ? "نئی سروس" : "Add Service"}
            </Button>
            <Button
              type="button"
              onClick={() => setDeptModal(true)}
              className="min-h-hd-target gap-2"
            >
              <Plus className="h-4 w-4" />
              {isUr ? "نیا شعبہ" : "Add Department"}
            </Button>
          </div>
        }
      />

      {error && <ErrorState retry={() => void loadAll()}>{error}</ErrorState>}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Layers className="h-4 w-4" />
              {isUr ? "شعبہ جات" : "Departments"}
            </h2>
            {departments.length === 0 ? (
              <EmptyState title={isUr ? "کوئی شعبہ نہیں" : "No departments yet"} />
            ) : (
              departments.map((d) => (
                <Card key={d.id}>
                  <CardContent className="flex items-center justify-between gap-3 py-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{d.name}</span>
                        {d.code && <Badge variant="outline">{d.code}</Badge>}
                        <Badge variant={d.isActive ? "cleared" : "destructive"}>
                          {d.isActive
                            ? isUr
                              ? "فعال"
                              : "Active"
                            : isUr
                              ? "غیر فعال"
                              : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="min-h-hd-target"
                      onClick={async () => {
                        await orgService.updateDepartment(d.id, {
                          isActive: !d.isActive,
                        });
                        await loadAll();
                      }}
                    >
                      {d.isActive
                        ? isUr
                          ? "غیر فعال"
                          : "Deactivate"
                        : isUr
                          ? "فعال"
                          : "Activate"}
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
            <PaginationBar
              page={page}
              limit={limit}
              total={total}
              totalPages={totalPages}
              loading={loading}
              onPageChange={setPage}
              onLimitChange={(n) => {
                setLimit(n);
                setPage(1);
              }}
            />
          </div>

          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Stethoscope className="h-4 w-4" />
              {isUr ? "طبی خدمات" : "Clinic Services"}
            </h2>
            {services.length === 0 ? (
              <EmptyState title={isUr ? "کوئی سروس نہیں" : "No services yet"} />
            ) : (
              services.map((s) => (
                <Card key={s.id}>
                  <CardContent className="flex items-center justify-between gap-3 py-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{s.name}</span>
                        {s.department && (
                          <Badge variant="secondary">{s.department.name}</Badge>
                        )}
                        {s.feeAmount != null && (
                          <Badge variant="outline">PKR {s.feeAmount}</Badge>
                        )}
                        <Badge variant={s.isActive ? "cleared" : "destructive"}>
                          {s.isActive
                            ? isUr
                              ? "فعال"
                              : "Active"
                            : isUr
                              ? "غیر فعال"
                              : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="min-h-hd-target"
                      onClick={async () => {
                        await orgService.updateService(s.id, { isActive: !s.isActive });
                        await loadAll();
                      }}
                    >
                      {s.isActive
                        ? isUr
                          ? "غیر فعال"
                          : "Deactivate"
                        : isUr
                          ? "فعال"
                          : "Activate"}
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {deptModal && (
        <Modal
          label={isUr ? "نیا شعبہ" : "Create department"}
          onClose={() => setDeptModal(false)}
        >
          <h3 className="text-hd-body text-hd-primary dark:text-hd-text-primary mb-3 font-bold">
            {isUr ? "نیا شعبہ" : "Create department"}
          </h3>
          <form onSubmit={handleCreateDept} className="space-y-4">
            <FormField
              id="dept-name"
              label={isUr ? "شعبے کا نام" : "Department name"}
              required
            >
              <Input
                id="dept-name"
                required
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
              />
            </FormField>
            <FormField id="dept-code" label={isUr ? "کوڈ (اختیاری)" : "Code (optional)"}>
              <Input
                id="dept-code"
                value={deptCode}
                onChange={(e) => setDeptCode(e.target.value)}
                placeholder="PSY"
              />
            </FormField>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeptModal(false)}>
                {isUr ? "منسوخ" : "Cancel"}
              </Button>
              <Button type="submit">{isUr ? "بنائیں" : "Create"}</Button>
            </div>
          </form>
        </Modal>
      )}

      {svcModal && (
        <Modal
          label={isUr ? "نئی سروس" : "Create service"}
          onClose={() => setSvcModal(false)}
        >
          <h3 className="text-hd-body text-hd-primary dark:text-hd-text-primary mb-3 font-bold">
            {isUr ? "نئی سروس" : "Create service"}
          </h3>
          <form onSubmit={handleCreateSvc} className="space-y-4">
            <FormField
              id="svc-name"
              label={isUr ? "سروس کا نام" : "Service name"}
              required
            >
              <Input
                id="svc-name"
                required
                value={svcName}
                onChange={(e) => setSvcName(e.target.value)}
              />
            </FormField>
            <FormField id="svc-dept" label={isUr ? "شعبہ" : "Department"}>
              <select
                id="svc-dept"
                value={svcDeptId}
                onChange={(e) => setSvcDeptId(e.target.value)}
                className="border-hd-border bg-hd-surface min-h-hd-target w-full rounded-xl border px-3 text-sm"
              >
                <option value="">{isUr ? "کوئی نہیں" : "None"}</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField id="svc-fee" label={isUr ? "فیس (PKR)" : "Fee (PKR)"}>
              <Input
                id="svc-fee"
                type="number"
                min="0"
                value={svcFee}
                onChange={(e) => setSvcFee(e.target.value)}
              />
            </FormField>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setSvcModal(false)}>
                {isUr ? "منسوخ" : "Cancel"}
              </Button>
              <Button type="submit">{isUr ? "بنائیں" : "Create"}</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
