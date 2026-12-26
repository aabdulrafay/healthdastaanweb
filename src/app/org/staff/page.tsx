"use client";

import { useCallback, useEffect, useState } from "react";
import { UserPlus, Stethoscope, ShieldCheck, RefreshCw } from "lucide-react";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { Badge } from "@/components/ui/badge";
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
import type {
  Department,
  OrgMember,
  PractitionerAffiliation,
} from "@/features/org/org-contracts";

const STAFF_ROLES = [
  {
    value: "org_admin",
    apiValue: "admin",
    labelEn: "Organization Admin",
    labelUr: "تنظیمی ایڈمن",
  },
  {
    value: "front_desk",
    apiValue: "front_desk",
    labelEn: "Front Desk",
    labelUr: "فرنٹ ڈیسک",
  },
  {
    value: "practitioner",
    apiValue: "practitioner",
    labelEn: "Practitioner",
    labelUr: "معالج",
  },
  { value: "staff", apiValue: "staff", labelEn: "Staff", labelUr: "عملہ" },
  { value: "owner", apiValue: "owner", labelEn: "Owner", labelUr: "مالک" },
];

export default function OrganizationStaffPage() {
  const locale = useLocale();
  const isUr = locale === "ur";
  const { success } = useAlert();

  const [tab, setTab] = useState<"members" | "practitioners" | "requests">("members");
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [practitioners, setPractitioners] = useState<PractitionerAffiliation[]>([]);
  const [requests, setRequests] = useState<
    Array<{
      id: string;
      practitionerId: string;
      practitionerName: string;
      practitionerEmail: string | null;
      category: string | null;
      specialtyCode: string;
      registrationNumber: string | null;
      affiliationStatus: string;
      isActive: boolean;
      departmentName: string | null;
      requestedAt: string | null;
    }>
  >([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState("front_desk");
  const [memberDeptId, setMemberDeptId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [affiliateOpen, setAffiliateOpen] = useState(false);
  const [pracEmail, setPracEmail] = useState("");
  const [pracDeptId, setPracDeptId] = useState("");
  const [pracSpecialty, setPracSpecialty] = useState("");

  const [editingMember, setEditingMember] = useState<OrgMember | null>(null);
  const [editRole, setEditRole] = useState("front_desk");
  const [editDeptId, setEditDeptId] = useState("");
  const [toggleMember, setToggleMember] = useState<OrgMember | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [deptRes, listRes] = await Promise.all([
        orgService.listDepartments(1, 100),
        tab === "members"
          ? orgService.listMembers(page, limit, search.trim() || undefined)
          : tab === "practitioners"
            ? orgService.listPractitioners(page, limit)
            : orgService.listPractitionerRequests(page, limit),
      ]);
      setDepartments(deptRes.data);
      if (tab === "members") {
        setMembers(listRes.data as OrgMember[]);
      } else if (tab === "practitioners") {
        setPractitioners(listRes.data as PractitionerAffiliation[]);
      } else {
        setRequests(listRes.data as typeof requests);
      }
      setTotal(listRes.meta.total);
      setTotalPages(listRes.meta.totalPages);
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [tab, page, limit, search]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(id);
  }, [loadData]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await orgService.addMember({
        email: memberEmail.trim(),
        staffRole: memberRole,
        ...(memberDeptId ? { departmentId: memberDeptId } : {}),
      });
      setAddMemberOpen(false);
      setMemberEmail("");
      setMemberDeptId("");
      await loadData();
      success(isUr ? "رکن شامل کر دیا گیا۔" : "Staff member added.");
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAffiliate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await orgService.affiliatePractitioner({
        email: pracEmail.trim(),
        ...(pracDeptId ? { departmentId: pracDeptId } : {}),
        ...(pracSpecialty.trim() ? { specialtyCode: pracSpecialty.trim() } : {}),
      });
      setAffiliateOpen(false);
      setPracEmail("");
      setPracDeptId("");
      setPracSpecialty("");
      await loadData();
      success(isUr ? "معالج منسلک کر دیا گیا۔" : "Practitioner affiliated.");
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    setSubmitting(true);
    setError(null);
    try {
      await orgService.updateMember(editingMember.id, {
        staffRole: editRole,
        departmentId: editDeptId || null,
      });
      setEditingMember(null);
      await loadData();
      success(isUr ? "عملے کا کردار اپ ڈیٹ ہو گیا۔" : "Member updated.");
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isUr ? "عملہ اور معالجین" : "Clinicians & Staff"}
        description={
          isUr
            ? "عملے کو شامل کریں، کردار تفویض کریں، شعبے منتخب کریں، اور تصدیق شدہ معالجین کو منسلک کریں۔"
            : "Invite staff, assign roles (admin, front desk, practitioner), assign departments, and affiliate verified clinicians."
        }
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAffiliateOpen(true)}
              className="min-h-hd-target gap-2"
            >
              <Stethoscope className="h-4 w-4" />
              {isUr ? "معالج منسلک کریں" : "Affiliate Practitioner"}
            </Button>
            <Button
              type="button"
              onClick={() => setAddMemberOpen(true)}
              className="min-h-hd-target gap-2"
            >
              <UserPlus className="h-4 w-4" />
              {isUr ? "عملہ شامل کریں" : "Add Staff"}
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          className="border-hd-border bg-hd-surface inline-flex rounded-xl border p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "members"}
            onClick={() => {
              setTab("members");
              setPage(1);
            }}
            className={`min-h-hd-target rounded-lg px-4 text-sm font-semibold transition ${
              tab === "members"
                ? "bg-hd-primary text-hd-primary-foreground"
                : "text-hd-text-secondary hover:bg-hd-surface-muted"
            }`}
          >
            {isUr ? "عملے کے ارکان" : "Staff Members"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "practitioners"}
            onClick={() => {
              setTab("practitioners");
              setPage(1);
            }}
            className={`min-h-hd-target rounded-lg px-4 text-sm font-semibold transition ${
              tab === "practitioners"
                ? "bg-hd-primary text-hd-primary-foreground"
                : "text-hd-text-secondary hover:bg-hd-surface-muted"
            }`}
          >
            {isUr ? "منسلک معالجین" : "Affiliated Practitioners"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "requests"}
            onClick={() => {
              setTab("requests");
              setPage(1);
            }}
            className={`min-h-hd-target rounded-lg px-4 text-sm font-semibold transition ${
              tab === "requests"
                ? "bg-hd-primary text-hd-primary-foreground"
                : "text-hd-text-secondary hover:bg-hd-surface-muted"
            }`}
          >
            {isUr ? "شمولیت کی درخواستیں" : "Affiliation Requests"}
          </button>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {tab === "members" && (
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={
                isUr ? "ای میل یا نام سے تلاش کریں" : "Search by email or name"
              }
              aria-label={isUr ? "عملہ تلاش کریں" : "Search staff"}
              className="min-h-hd-target w-full sm:w-64"
            />
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadData()}
            className="min-h-hd-target gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            {isUr ? "تازہ کریں" : "Refresh"}
          </Button>
        </div>
      </div>

      {error && <ErrorState retry={() => void loadData()}>{error}</ErrorState>}

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : tab === "members" ? (
        members.length === 0 ? (
          <EmptyState title={isUr ? "کوئی عملہ موجود نہیں" : "No staff members yet"}>
            {isUr
              ? "اس ادارے میں فرنٹ ڈیسک، ایڈمن یا معالج شامل کرنے کے لیے عملہ شامل کریں دبائیں۔"
              : "Use Add Staff to add front desk, admin, or practitioner members."}
          </EmptyState>
        ) : (
          <div className="space-y-3">
            {members.map((m) => {
              const displayName = m.user?.practitioner
                ? `${m.user.practitioner.givenName ?? ""} ${m.user.practitioner.familyName ?? ""}`.trim()
                : m.user?.patient
                  ? `${m.user.patient.givenName ?? ""} ${m.user.patient.familyName ?? ""}`.trim()
                  : m.user?.email || m.userId;
              return (
                <Card key={m.id}>
                  <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 py-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-hd-primary dark:text-hd-text-primary font-semibold">
                          {displayName}
                        </span>
                        <Badge
                          variant={m.status === "active" ? "cleared" : "destructive"}
                        >
                          {m.status}
                        </Badge>
                        <Badge variant="outline">{m.staffRole}</Badge>
                        {m.department && (
                          <Badge variant="secondary">{m.department.name}</Badge>
                        )}
                      </div>
                      <p className="text-hd-caption text-hd-text-secondary mt-1">
                        {m.user?.email}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-hd-target"
                        onClick={() => {
                          setEditingMember(m);
                          setEditRole(m.staffRole);
                          setEditDeptId(m.departmentId || "");
                        }}
                      >
                        {isUr ? "تبدیل کریں" : "Edit role / dept"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className={`min-h-hd-target ${
                          m.status === "active" ? "text-hd-danger" : "text-hd-success"
                        }`}
                        onClick={() => setToggleMember(m)}
                      >
                        {m.status === "active"
                          ? isUr
                            ? "معطل کریں"
                            : "Deactivate"
                          : isUr
                            ? "فعال کریں"
                            : "Reactivate"}
                      </Button>
                    </div>
                  </CardHeader>
                </Card>
              );
            })}
            <PaginationBar
              page={page}
              limit={limit}
              total={total}
              totalPages={totalPages}
              loading={loading}
              onPageChange={setPage}
              onLimitChange={(next) => {
                setLimit(next);
                setPage(1);
              }}
            />
          </div>
        )
      ) : practitioners.length === 0 ? (
        <EmptyState
          title={isUr ? "کوئی منسلک معالج نہیں" : "No affiliated practitioners"}
        >
          {isUr
            ? "تصدیق شدہ ڈاکٹر یا معالج کو منسلک کریں۔"
            : "Affiliate a verified practitioner to schedule clinic visits and assign departments."}
        </EmptyState>
      ) : tab === "requests" ? (
        requests.length === 0 ? (
          <EmptyState title={isUr ? "کوئی درخواست نہیں" : "No affiliation requests"}>
            {isUr
              ? "جب کوئی معالج آپ کے ادارے میں شامل ہونے کی درخواست کرے گا تو وہ یہاں نظر آئے گی۔"
              : "When a verified doctor requests to join your organization, it appears here."}
          </EmptyState>
        ) : (
          <div className="space-y-3">
            {requests.map((r) => (
              <Card key={r.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{r.practitionerName}</span>
                      <Badge
                        variant={
                          r.affiliationStatus === "active"
                            ? "cleared"
                            : r.affiliationStatus === "pending"
                              ? "warning"
                              : "destructive"
                        }
                      >
                        {r.affiliationStatus}
                      </Badge>
                    </div>
                    <p className="text-hd-caption text-hd-text-secondary">
                      {[r.practitionerEmail, r.specialtyCode, r.registrationNumber]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  {r.affiliationStatus === "pending" && (
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="min-h-hd-target"
                        onClick={async () => {
                          await orgService.respondPractitionerRequest(r.id, "accept");
                          await loadData();
                          success(
                            isUr
                              ? "درخواست منظور ہو گئی۔"
                              : "Affiliation request accepted."
                          );
                        }}
                      >
                        {isUr ? "منظور کریں" : "Accept"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-hd-target text-hd-danger"
                        onClick={async () => {
                          await orgService.respondPractitionerRequest(r.id, "decline");
                          await loadData();
                          success(
                            isUr
                              ? "درخواست مسترد ہو گئی۔"
                              : "Affiliation request declined."
                          );
                        }}
                      >
                        {isUr ? "مسترد کریں" : "Decline"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-3">
          {practitioners.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <ShieldCheck className="text-hd-secondary h-4 w-4" />
                    <span className="font-semibold">
                      {p.practitioner
                        ? `${p.practitioner.givenName ?? ""} ${p.practitioner.familyName ?? ""}`.trim()
                        : p.practitionerId}
                    </span>
                    <Badge variant={p.isActive ? "cleared" : "destructive"}>
                      {p.isActive
                        ? isUr
                          ? "فعال"
                          : "Active"
                        : isUr
                          ? "غیر فعال"
                          : "Inactive"}
                    </Badge>
                    <Badge variant="outline">{p.specialtyCode}</Badge>
                    {p.department && (
                      <Badge variant="secondary">{p.department.name}</Badge>
                    )}
                  </div>
                  <p className="text-hd-caption text-hd-text-secondary mt-1">
                    {p.practitioner?.user?.email}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-hd-target"
                  onClick={async () => {
                    await orgService.updatePractitionerAffiliation(p.id, {
                      isActive: !p.isActive,
                    });
                    await loadData();
                  }}
                >
                  {p.isActive
                    ? isUr
                      ? "غیر فعال کریں"
                      : "Deactivate"
                    : isUr
                      ? "فعال کریں"
                      : "Reactivate"}
                </Button>
              </CardContent>
            </Card>
          ))}
          <PaginationBar
            page={page}
            limit={limit}
            total={total}
            totalPages={totalPages}
            loading={loading}
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
          />
        </div>
      )}

      {addMemberOpen && (
        <Modal
          label={isUr ? "نیا رکن شامل کریں" : "Add staff member"}
          onClose={() => setAddMemberOpen(false)}
        >
          <h3 className="text-hd-body text-hd-primary dark:text-hd-text-primary mb-3 font-bold">
            {isUr ? "نیا رکن شامل کریں" : "Add staff member"}
          </h3>
          <form onSubmit={handleAddMember} className="space-y-4">
            <FormField
              id="member-email"
              label={isUr ? "صارف کا ای میل" : "Registered user email"}
              required
            >
              <Input
                id="member-email"
                type="email"
                required
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                placeholder="staff@healthdastaan.local"
              />
            </FormField>
            <FormField id="member-role" label={isUr ? "کردار" : "Role"} required>
              <select
                id="member-role"
                value={memberRole}
                onChange={(e) => setMemberRole(e.target.value)}
                className="border-hd-border bg-hd-surface min-h-hd-target w-full rounded-xl border px-3 text-sm"
              >
                {STAFF_ROLES.map((r) => (
                  <option key={r.apiValue} value={r.apiValue}>
                    {isUr ? r.labelUr : r.labelEn}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField
              id="member-dept"
              label={isUr ? "شعبہ (اختیاری)" : "Department (optional)"}
            >
              <select
                id="member-dept"
                value={memberDeptId}
                onChange={(e) => setMemberDeptId(e.target.value)}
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
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddMemberOpen(false)}
              >
                {isUr ? "منسوخ کریں" : "Cancel"}
              </Button>
              <Button type="submit" disabled={submitting}>
                {isUr ? "شامل کریں" : "Add Member"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {affiliateOpen && (
        <Modal
          label={isUr ? "تصدیق شدہ معالج منسلک کریں" : "Affiliate verified practitioner"}
          onClose={() => setAffiliateOpen(false)}
        >
          <h3 className="text-hd-body text-hd-primary dark:text-hd-text-primary mb-3 font-bold">
            {isUr ? "تصدیق شدہ معالج منسلک کریں" : "Affiliate verified practitioner"}
          </h3>
          <form onSubmit={handleAffiliate} className="space-y-4">
            <FormField
              id="prac-email"
              label={isUr ? "معالج کا ای میل" : "Practitioner email"}
              required
            >
              <Input
                id="prac-email"
                type="email"
                required
                value={pracEmail}
                onChange={(e) => setPracEmail(e.target.value)}
              />
            </FormField>
            <FormField
              id="prac-dept"
              label={isUr ? "شعبہ (اختیاری)" : "Department (optional)"}
            >
              <select
                id="prac-dept"
                value={pracDeptId}
                onChange={(e) => setPracDeptId(e.target.value)}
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
            <FormField
              id="prac-spec"
              label={isUr ? "تخصص (اختیاری)" : "Specialty code (optional)"}
            >
              <Input
                id="prac-spec"
                value={pracSpecialty}
                onChange={(e) => setPracSpecialty(e.target.value)}
                placeholder="psychiatry"
              />
            </FormField>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAffiliateOpen(false)}
              >
                {isUr ? "منسوخ کریں" : "Cancel"}
              </Button>
              <Button type="submit" disabled={submitting}>
                {isUr ? "منسلک کریں" : "Affiliate"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {editingMember && (
        <Modal
          label={
            isUr ? "رکن کا کردار اور شعبہ تبدیل کریں" : "Update member role & department"
          }
          onClose={() => setEditingMember(null)}
        >
          <h3 className="text-hd-body text-hd-primary dark:text-hd-text-primary mb-3 font-bold">
            {isUr
              ? "رکن کا کردار اور شعبہ تبدیل کریں"
              : "Update member role & department"}
          </h3>
          <form onSubmit={handleUpdateMember} className="space-y-4">
            <FormField id="edit-role" label={isUr ? "کردار" : "Role"} required>
              <select
                id="edit-role"
                value={editRole}
                onChange={(e) => setEditRole(e.target.value)}
                className="border-hd-border bg-hd-surface min-h-hd-target w-full rounded-xl border px-3 text-sm"
              >
                {STAFF_ROLES.map((r) => (
                  <option key={r.apiValue} value={r.apiValue}>
                    {isUr ? r.labelUr : r.labelEn}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField id="edit-dept" label={isUr ? "شعبہ" : "Department"}>
              <select
                id="edit-dept"
                value={editDeptId}
                onChange={(e) => setEditDeptId(e.target.value)}
                className="border-hd-border bg-hd-surface min-h-hd-target w-full rounded-xl border px-3 text-sm"
              >
                <option value="">{isUr ? "کوئی نہیں" : "Unassigned"}</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </FormField>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingMember(null)}
              >
                {isUr ? "منسوخ کریں" : "Cancel"}
              </Button>
              <Button type="submit" disabled={submitting}>
                {isUr ? "محفوظ کریں" : "Save changes"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {toggleMember && (
        <ConfirmDialog
          title={
            toggleMember.status === "active"
              ? isUr
                ? "رکن کو معطل کریں"
                : "Deactivate member"
              : isUr
                ? "رکن کو فعال کریں"
                : "Reactivate member"
          }
          consequence={
            toggleMember.status === "active"
              ? isUr
                ? "معطل رکن اس ادارے تک رسائی کھو دے گا۔"
                : "This member will lose access to this organization until reactivated."
              : isUr
                ? "یہ رکن دوبارہ اس ادارے تک رسائی حاصل کر لے گا۔"
                : "Restore active organization access for this member?"
          }
          action={
            toggleMember.status === "active"
              ? isUr
                ? "معطل کریں"
                : "Deactivate"
              : isUr
                ? "فعال کریں"
                : "Reactivate"
          }
          onClose={() => setToggleMember(null)}
          onConfirm={async () => {
            if (!toggleMember) return;
            try {
              await orgService.updateMember(toggleMember.id, {
                status: toggleMember.status === "active" ? "suspended" : "active",
              });
              setToggleMember(null);
              await loadData();
              success(isUr ? "حیثیت اپ ڈیٹ ہو گئی۔" : "Member status updated.");
            } catch (err) {
              setError(getUserFacingErrorMessage(err));
              setToggleMember(null);
            }
          }}
        />
      )}
    </div>
  );
}
