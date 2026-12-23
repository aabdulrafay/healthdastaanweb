"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarClock, CheckCircle2, Clock, Power, Video, XCircle } from "lucide-react";
import { apiClient, getUserFacingErrorMessage } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AvailabilityState {
  status: "online" | "offline" | "busy";
  offlineReason?: string | null;
  instantConsultationEnabled?: boolean;
}

interface InstantRequestItem {
  id: string;
  status: string;
  appointmentType: string;
  reason?: string | null;
  feeAmount: number;
  feeCurrency: string;
  feeBand: string;
  expiresAt: string;
  patient?: { givenName?: string; familyName?: string };
  appointment?: { id: string; jitsiLink?: string | null } | null;
}

interface TimeRequestItem {
  id: string;
  status: string;
  appointmentType: string;
  requestedStartTime: string;
  proposedStartTime?: string | null;
  reason?: string | null;
  feeAmount: number;
  feeCurrency: string;
  feeBand: string;
  expiresAt: string;
  patient?: { givenName?: string; familyName?: string };
}

function formatOfflineReason(reason?: string | null): string | null {
  switch (reason) {
    case "heartbeat_timeout":
      return "You are offline – you were inactive for 10 minutes.";
    case "busy_timeout":
      return "You are offline – your previous consultation ended without completion.";
    case "switched_to_patient_mode":
      return "You are offline because you switched to Patient mode.";
    case "signed_out":
      return "You are offline – you signed out.";
    case "manual":
      return "You are currently offline.";
    default:
      return reason ? `You are offline (${reason}).` : null;
  }
}

export function DoctorAvailabilityPanel() {
  const [availability, setAvailability] = useState<AvailabilityState | null>(null);
  const [instantRequests, setInstantRequests] = useState<InstantRequestItem[]>([]);
  const [timeRequests, setTimeRequests] = useState<TimeRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [proposeId, setProposeId] = useState<string | null>(null);
  const [proposeTime, setProposeTime] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const availRes = await apiClient<{ data?: AvailabilityState } & AvailabilityState>(
        "/v1/practitioners/me/availability"
      );
      const avail = (availRes.data ?? availRes) as AvailabilityState;
      setAvailability(avail);

      const [instRes, timeRes] = await Promise.all([
        avail.instantConsultationEnabled !== false
          ? apiClient<{
              data?: { items?: InstantRequestItem[] };
              items?: InstantRequestItem[];
            }>("/v1/practitioners/me/consultation-requests").catch(() => ({
              data: { items: [] as InstantRequestItem[] },
              items: [] as InstantRequestItem[],
            }))
          : Promise.resolve({
              data: { items: [] as InstantRequestItem[] },
              items: [] as InstantRequestItem[],
            }),
        apiClient<{ data?: { items?: TimeRequestItem[] }; items?: TimeRequestItem[] }>(
          "/v1/practitioners/me/appointment-requests"
        ).catch(() => ({
          data: { items: [] as TimeRequestItem[] },
          items: [] as TimeRequestItem[],
        })),
      ]);

      setInstantRequests(
        (instRes.data?.items ?? instRes.items ?? []) as InstantRequestItem[]
      );
      setTimeRequests((timeRes.data?.items ?? timeRes.items ?? []) as TimeRequestItem[]);
      setError(null);
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAll]);

  // Foreground-only polling (Neon free tier): 60s heartbeat + 10s instant-request poll
  useEffect(() => {
    if (!availability || availability.status === "offline") return;

    const sendHeartbeat = () => {
      if (document.visibilityState !== "visible") return;
      void apiClient("/v1/practitioners/me/heartbeat", { method: "POST" }).catch(
        () => {}
      );
    };

    const pollIncoming = () => {
      if (document.visibilityState !== "visible") return;
      void loadAll();
    };

    const hbTimer = window.setInterval(sendHeartbeat, 60_000);
    const pollTimer = window.setInterval(pollIncoming, 10_000);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void loadAll();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(hbTimer);
      window.clearInterval(pollTimer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [availability, loadAll]);

  async function toggleOnline() {
    if (!availability) return;
    const nextStatus = availability.status === "online" ? "offline" : "online";
    setToggling(true);
    setError(null);
    setNotice(null);
    try {
      await apiClient("/v1/practitioners/me/availability", {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadAll();
      setNotice(
        nextStatus === "online"
          ? "You are now online for instant consultations."
          : "You are now offline."
      );
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    } finally {
      setToggling(false);
    }
  }

  async function handleInstantAction(id: string, action: "accept" | "decline") {
    setBusyActionId(id);
    setError(null);
    setNotice(null);
    try {
      await apiClient(`/v1/practitioners/me/consultation-requests/${id}/${action}`, {
        method: "POST",
        body: JSON.stringify(
          action === "decline" ? { reason: "Unavailable right now" } : {}
        ),
      });
      setNotice(
        action === "accept"
          ? "Consultation accepted and appointment booked."
          : "Consultation request declined."
      );
      await loadAll();
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    } finally {
      setBusyActionId(null);
    }
  }

  async function handleTimeAction(id: string, action: "confirm" | "decline" | "propose") {
    setBusyActionId(id);
    setError(null);
    setNotice(null);
    try {
      const payload =
        action === "propose"
          ? {
              proposedStartTime: new Date(proposeTime).toISOString(),
              reason: "Alternative time proposed",
            }
          : action === "decline"
            ? { reason: "Requested time not available" }
            : {};
      await apiClient(`/v1/practitioners/me/appointment-requests/${id}/${action}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setProposeId(null);
      setProposeTime("");
      setNotice(
        action === "confirm"
          ? "Appointment request confirmed and booked."
          : action === "propose"
            ? "Alternative time proposed to the patient."
            : "Appointment request declined."
      );
      await loadAll();
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    } finally {
      setBusyActionId(null);
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="text-hd-small text-hd-text-secondary py-6">
          Loading availability and consultation requests...
        </CardContent>
      </Card>
    );
  }

  const pendingInstant = instantRequests.filter((r) => r.status === "requested");
  const pendingTime = timeRequests.filter((r) => r.status === "pending_doctor");
  const offlineBanner =
    availability?.status === "offline"
      ? formatOfflineReason(availability.offlineReason)
      : null;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Power className="text-hd-secondary h-4 w-4" aria-hidden="true" />
              Live Consultation Availability
            </CardTitle>
            <p className="text-hd-small text-hd-text-secondary">
              Status:{" "}
              <span className="font-semibold uppercase">
                {availability?.status ?? "offline"}
              </span>
            </p>
          </div>
          <Button
            type="button"
            variant={availability?.status === "online" ? "outline" : "default"}
            disabled={toggling || availability?.status === "busy"}
            onClick={() => void toggleOnline()}
          >
            {availability?.status === "online"
              ? "Go Offline"
              : availability?.status === "busy"
                ? "In Consultation"
                : "Go Online"}
          </Button>
        </CardHeader>
        {(offlineBanner || error || notice) && (
          <CardContent className="space-y-2 pt-0">
            {offlineBanner && (
              <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                {offlineBanner}
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-800 dark:bg-red-950/40 dark:text-red-200"
              >
                {error}
              </p>
            )}
            {notice && (
              <p className="rounded-md bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                {notice}
              </p>
            )}
          </CardContent>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Video className="text-hd-secondary h-4 w-4" aria-hidden="true" />
              Incoming Instant Requests ({pendingInstant.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingInstant.length === 0 ? (
              <p className="text-hd-small text-hd-text-secondary">
                No incoming instant consultation requests right now.
              </p>
            ) : (
              pendingInstant.map((req) => (
                <div
                  key={req.id}
                  className="border-hd-border space-y-2 rounded-lg border p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">
                      {req.patient?.givenName} {req.patient?.familyName}
                    </span>
                    <span className="text-hd-text-secondary text-xs">
                      {req.feeCurrency} {req.feeAmount} ({req.feeBand})
                    </span>
                  </div>
                  {req.reason && (
                    <p className="text-hd-text-secondary text-xs">{req.reason}</p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={busyActionId === req.id}
                      onClick={() => void handleInstantAction(req.id, "accept")}
                    >
                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      Accept
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={busyActionId === req.id}
                      onClick={() => void handleInstantAction(req.id, "decline")}
                    >
                      <XCircle className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      Decline
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <CalendarClock className="text-hd-secondary h-4 w-4" aria-hidden="true" />
              Appointment Time Requests ({pendingTime.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingTime.length === 0 ? (
              <p className="text-hd-small text-hd-text-secondary">
                No slotless appointment time requests awaiting confirmation.
              </p>
            ) : (
              pendingTime.map((req) => (
                <div
                  key={req.id}
                  className="border-hd-border space-y-2 rounded-lg border p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">
                      {req.patient?.givenName} {req.patient?.familyName}
                    </span>
                    <span className="text-hd-text-secondary text-xs">
                      {req.feeCurrency} {req.feeAmount} ({req.feeBand})
                    </span>
                  </div>
                  <p className="text-hd-text-secondary flex items-center gap-1 text-xs">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {new Date(req.requestedStartTime).toLocaleString()} (
                    {req.appointmentType})
                  </p>
                  {req.reason && (
                    <p className="text-hd-text-secondary text-xs">{req.reason}</p>
                  )}
                  {proposeId === req.id ? (
                    <div className="space-y-2 pt-1">
                      <label className="block text-xs font-medium">
                        Propose alternative date &amp; time
                        <input
                          type="datetime-local"
                          value={proposeTime}
                          onChange={(e) => setProposeTime(e.target.value)}
                          className="border-hd-border mt-1 block w-full rounded-md border bg-transparent px-2 py-1 text-xs"
                        />
                      </label>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={!proposeTime || busyActionId === req.id}
                          onClick={() => void handleTimeAction(req.id, "propose")}
                        >
                          Send Proposal
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setProposeId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={busyActionId === req.id}
                        onClick={() => void handleTimeAction(req.id, "confirm")}
                      >
                        Confirm
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busyActionId === req.id}
                        onClick={() => setProposeId(req.id)}
                      >
                        Propose Time
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busyActionId === req.id}
                        onClick={() => void handleTimeAction(req.id, "decline")}
                      >
                        Decline
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
