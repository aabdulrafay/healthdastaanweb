"use client";

import { useCallback, useEffect, useState } from "react";
import { Calendar, Clock, RefreshCw } from "lucide-react";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
import type {
  ClinicAppointment,
  ClinicSlot,
  PractitionerAffiliation,
} from "@/features/org/org-contracts";

export default function OrganizationSchedulePage() {
  const locale = useLocale();
  const isUr = locale === "ur";
  const { success } = useAlert();

  const [slots, setSlots] = useState<ClinicSlot[]>([]);
  const [practitioners, setPractitioners] = useState<PractitionerAffiliation[]>([]);
  const [appointments, setAppointments] = useState<ClinicAppointment[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createSlotOpen, setCreateSlotOpen] = useState(false);
  const [slotRoleId, setSlotRoleId] = useState("");
  const [slotStart, setSlotStart] = useState("");
  const [slotDurationMins, setSlotDurationMins] = useState("30");
  const [slotType, setSlotType] = useState<"in_person" | "online">("in_person");

  const [bookingSlot, setBookingSlot] = useState<ClinicSlot | null>(null);
  const [patientEmail, setPatientEmail] = useState("");
  const [visitReason, setVisitReason] = useState("");

  const [rescheduling, setRescheduling] = useState<ClinicAppointment | null>(null);
  const [newSlotId, setNewSlotId] = useState("");
  const [cancelling, setCancelling] = useState<ClinicAppointment | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [slotsRes, apptsRes, pracsRes] = await Promise.all([
        orgService.listClinicSlots(1, 50),
        orgService.listClinicAppointments(page, limit),
        orgService
          .listPractitioners(1, 50)
          .catch(() => ({ data: [] as PractitionerAffiliation[] })),
      ]);
      setSlots(slotsRes.data);
      setAppointments(apptsRes.data);
      setPractitioners(pracsRes.data.filter((p) => p.isActive));
      setTotal(apptsRes.meta.total);
      setTotalPages(apptsRes.meta.totalPages);
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(id);
  }, [loadData]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingSlot) return;
    try {
      await orgService.bookClinicAppointment({
        slotId: bookingSlot.id,
        patientEmail: patientEmail.trim(),
        reason: visitReason.trim() || undefined,
      });
      setBookingSlot(null);
      setPatientEmail("");
      setVisitReason("");
      await loadData();
      success(isUr ? "ملاقات بک ہو گئی۔" : "Appointment booked.");
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    }
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduling || !newSlotId) return;
    try {
      await orgService.rescheduleAppointment(rescheduling.id, { newSlotId });
      setRescheduling(null);
      setNewSlotId("");
      await loadData();
      success(isUr ? "ملاقات کا وقت تبدیل ہو گیا۔" : "Appointment rescheduled.");
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    }
  };

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotRoleId || !slotStart) return;
    const start = new Date(slotStart);
    const mins = Math.max(10, Number.parseInt(slotDurationMins, 10) || 30);
    const end = new Date(start.getTime() + mins * 60 * 1000);
    try {
      await orgService.createClinicSlots({
        practitionerRoleId: slotRoleId,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        slotType,
      });
      setCreateSlotOpen(false);
      setSlotStart("");
      await loadData();
      success(isUr ? "سلاٹ شامل ہو گیا۔" : "Clinic slot created.");
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    }
  };

  const handleWithdrawSlot = async (slotId: string) => {
    try {
      await orgService.deleteClinicSlot(slotId);
      await loadData();
      success(isUr ? "سلاٹ واپس لے لیا گیا۔" : "Slot withdrawn.");
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    }
  };

  const handleStatusAction = async (
    appointmentId: string,
    action: "arrive" | "complete" | "no-show"
  ) => {
    try {
      if (action === "arrive") await orgService.arriveAppointment(appointmentId);
      else if (action === "complete") await orgService.completeAppointment(appointmentId);
      else await orgService.noShowAppointment(appointmentId);
      await loadData();
      success(
        action === "arrive"
          ? isUr
            ? "مریض کی آمد درج ہو گئی۔"
            : "Patient marked as arrived."
          : action === "complete"
            ? isUr
              ? "ملاقات مکمل ہو گئی۔"
              : "Appointment completed."
            : isUr
              ? "غیر حاضری درج ہو گئی۔"
              : "Marked as no-show."
      );
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    }
  };

  const freeSlots = slots.filter((s) => !s.isBooked);

  return (
    <div className="space-y-6">
      <PageHeader
        title={isUr ? "کلینک شیڈول اور فرنٹ ڈیسک" : "Clinic Schedule & Front Desk"}
        description={
          isUr
            ? "دستیاب اوقات دیکھیں، مریضوں کی ملاقات بک کریں، وقت تبدیل کریں یا منسوخ کریں (طبی ریکارڈ پوشیدہ رہتے ہیں)۔"
            : "View clinic slots, book patients, reschedule, or cancel appointments without exposing clinical records."
        }
        action={
          <div className="flex flex-wrap gap-2">
            {practitioners.length > 0 && (
              <Button
                type="button"
                className="min-h-hd-target"
                onClick={() => {
                  setSlotRoleId((prev) => prev || practitioners[0]?.id || "");
                  setCreateSlotOpen(true);
                }}
              >
                {isUr ? "نیا سلاٹ بنائیں" : "Create Slot"}
              </Button>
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
        }
      />

      {error && <ErrorState retry={() => void loadData()}>{error}</ErrorState>}

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Clock className="h-4 w-4" />
              {isUr ? "دستیاب سلاٹس" : "Available Slots"}
            </h2>
            {freeSlots.length === 0 ? (
              <EmptyState title={isUr ? "کوئی دستیاب سلاٹ نہیں" : "No open slots"} />
            ) : (
              freeSlots.map((s) => (
                <Card key={s.id}>
                  <CardContent className="flex items-center justify-between gap-3 py-4">
                    <div>
                      <p className="font-semibold">
                        {s.practitionerRole?.practitioner
                          ? `${s.practitionerRole.practitioner.givenName} ${s.practitionerRole.practitioner.familyName}`
                          : "Practitioner"}
                      </p>
                      <p className="text-hd-caption text-hd-text-secondary">
                        {new Date(s.startTime).toLocaleString()} ({s.slotType})
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="min-h-hd-target"
                        onClick={() => setBookingSlot(s)}
                      >
                        {isUr ? "بک کریں" : "Book Patient"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-hd-target text-hd-danger"
                        onClick={() => void handleWithdrawSlot(s.id)}
                      >
                        {isUr ? "واپس لیں" : "Withdraw"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Calendar className="h-4 w-4" />
              {isUr ? "کلینک کی ملاقاتیں" : "Clinic Appointments"}
            </h2>
            {appointments.length === 0 ? (
              <EmptyState title={isUr ? "کوئی ملاقات نہیں" : "No clinic appointments"} />
            ) : (
              appointments.map((a) => (
                <Card key={a.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{a.patientName}</span>
                        <Badge
                          variant={a.status === "cancelled" ? "destructive" : "cleared"}
                        >
                          {a.status}
                        </Badge>
                      </div>
                      <p className="text-hd-caption text-hd-text-secondary">
                        {a.practitionerName} · {new Date(a.startTime).toLocaleString()}
                      </p>
                    </div>
                    {(a.status === "booked" || a.status === "arrived") && (
                      <div className="flex flex-wrap gap-2">
                        {a.status === "booked" && (
                          <Button
                            type="button"
                            size="sm"
                            className="min-h-hd-target"
                            onClick={() => void handleStatusAction(a.id, "arrive")}
                          >
                            {isUr ? "آمد درج کریں" : "Mark Arrived"}
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="min-h-hd-target"
                          onClick={() => void handleStatusAction(a.id, "complete")}
                        >
                          {isUr ? "مکمل" : "Complete"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="min-h-hd-target text-hd-warning"
                          onClick={() => void handleStatusAction(a.id, "no-show")}
                        >
                          {isUr ? "غیر حاضر" : "No-show"}
                        </Button>
                        {a.status === "booked" && (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="min-h-hd-target"
                              onClick={() => setRescheduling(a)}
                            >
                              {isUr ? "وقت بدلیں" : "Reschedule"}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="min-h-hd-target text-hd-danger"
                              onClick={() => setCancelling(a)}
                            >
                              {isUr ? "منسوخ" : "Cancel"}
                            </Button>
                          </>
                        )}
                      </div>
                    )}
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
        </div>
      )}

      {createSlotOpen && (
        <Modal
          label={isUr ? "نیا سلاٹ بنائیں" : "Create clinic slot"}
          onClose={() => setCreateSlotOpen(false)}
        >
          <h3 className="text-hd-body text-hd-primary dark:text-hd-text-primary mb-3 font-bold">
            {isUr ? "نیا سلاٹ بنائیں" : "Create clinic slot"}
          </h3>
          <form onSubmit={handleCreateSlot} className="space-y-4">
            <FormField id="slot-doctor" label={isUr ? "ڈاکٹر" : "Doctor"} required>
              <select
                id="slot-doctor"
                value={slotRoleId}
                onChange={(e) => setSlotRoleId(e.target.value)}
                className="min-h-hd-target w-full rounded-md border px-3 py-2 text-sm"
              >
                {practitioners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.practitioner
                      ? `${p.practitioner.givenName ?? ""} ${p.practitioner.familyName ?? ""}`.trim() ||
                        p.specialtyCode
                      : p.specialtyCode}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField id="slot-start" label={isUr ? "شروع وقت" : "Start time"} required>
              <Input
                id="slot-start"
                type="datetime-local"
                required
                value={slotStart}
                onChange={(e) => setSlotStart(e.target.value)}
              />
            </FormField>
            <FormField
              id="slot-duration"
              label={isUr ? "دورانیہ (منٹ)" : "Duration (minutes)"}
              required
            >
              <Input
                id="slot-duration"
                type="number"
                min={10}
                max={120}
                required
                value={slotDurationMins}
                onChange={(e) => setSlotDurationMins(e.target.value)}
              />
            </FormField>
            <FormField id="slot-type" label={isUr ? "قسم" : "Consultation type"}>
              <select
                id="slot-type"
                value={slotType}
                onChange={(e) => setSlotType(e.target.value as "in_person" | "online")}
                className="min-h-hd-target w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="in_person">{isUr ? "کلینک میں" : "In-person"}</option>
                <option value="online">{isUr ? "آن لائن" : "Online"}</option>
              </select>
            </FormField>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateSlotOpen(false)}
              >
                {isUr ? "بند کریں" : "Cancel"}
              </Button>
              <Button type="submit">{isUr ? "محفوظ کریں" : "Save Slot"}</Button>
            </div>
          </form>
        </Modal>
      )}

      {bookingSlot && (
        <Modal
          label={isUr ? "ملاقات بک کریں" : "Book patient into slot"}
          onClose={() => setBookingSlot(null)}
        >
          <h3 className="text-hd-body text-hd-primary dark:text-hd-text-primary mb-3 font-bold">
            {isUr ? "ملاقات بک کریں" : "Book patient into slot"}
          </h3>
          <form onSubmit={handleBook} className="space-y-4">
            <FormField
              id="book-email"
              label={isUr ? "مریض کا ای میل" : "Patient email"}
              required
            >
              <Input
                id="book-email"
                type="email"
                required
                value={patientEmail}
                onChange={(e) => setPatientEmail(e.target.value)}
              />
            </FormField>
            <FormField
              id="book-reason"
              label={isUr ? "وجہ (اختیاری)" : "Visit reason (optional)"}
            >
              <Input
                id="book-reason"
                value={visitReason}
                onChange={(e) => setVisitReason(e.target.value)}
              />
            </FormField>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setBookingSlot(null)}
              >
                {isUr ? "منسوخ" : "Cancel"}
              </Button>
              <Button type="submit">{isUr ? "بک کریں" : "Confirm Booking"}</Button>
            </div>
          </form>
        </Modal>
      )}

      {rescheduling && (
        <Modal
          label={isUr ? "نیا وقت منتخب کریں" : "Reschedule appointment"}
          onClose={() => setRescheduling(null)}
        >
          <h3 className="text-hd-body text-hd-primary dark:text-hd-text-primary mb-3 font-bold">
            {isUr ? "نیا وقت منتخب کریں" : "Reschedule appointment"}
          </h3>
          <form onSubmit={handleReschedule} className="space-y-4">
            <FormField
              id="resched-slot"
              label={isUr ? "نیا دستیاب سلاٹ" : "New open slot"}
              required
            >
              <select
                id="resched-slot"
                required
                value={newSlotId}
                onChange={(e) => setNewSlotId(e.target.value)}
                className="border-hd-border bg-hd-surface min-h-hd-target w-full rounded-xl border px-3 text-sm"
              >
                <option value="">{isUr ? "سلاٹ منتخب کریں" : "Select slot"}</option>
                {freeSlots.map((s) => (
                  <option key={s.id} value={s.id}>
                    {new Date(s.startTime).toLocaleString()} ({s.slotType})
                  </option>
                ))}
              </select>
            </FormField>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRescheduling(null)}
              >
                {isUr ? "منسوخ" : "Cancel"}
              </Button>
              <Button type="submit">{isUr ? "محفوظ کریں" : "Reschedule"}</Button>
            </div>
          </form>
        </Modal>
      )}

      {cancelling && (
        <ConfirmDialog
          title={isUr ? "ملاقات منسوخ کریں" : "Cancel appointment"}
          consequence={
            isUr
              ? "ملاقات منسوخ کرنے کی وجہ درج کریں۔"
              : "Provide a reason to cancel this appointment."
          }
          action={isUr ? "منسوخ کریں" : "Cancel Appointment"}
          reasonRequired
          onClose={() => setCancelling(null)}
          onConfirm={async (reason) => {
            if (!cancelling || !reason) return;
            await orgService.cancelAppointment(cancelling.id, reason);
            setCancelling(null);
            await loadData();
            success(isUr ? "ملاقات منسوخ ہو گئی۔" : "Appointment cancelled.");
          }}
        />
      )}
    </div>
  );
}
