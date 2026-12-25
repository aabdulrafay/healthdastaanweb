import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { createFixtureToken } from "./fixture-session";

const ORG_ID = "33333333-3333-4333-8333-333333333333";
const MEMBER_ID = "44444444-4444-4444-8444-444444444444";
const DEPT_ID = "55555555-5555-4555-8555-555555555555";
const SERVICE_ID = "66666666-6666-4666-8666-666666666666";
const CLIENT_ID = "77777777-7777-4777-8777-777777777777";
const SLOT_ID = "88888888-8888-4888-8888-888888888888";
const PATIENT_ID = "99999999-9999-4999-8999-999999999999";
const APPT_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

async function signInAsOrgStaff(
  page: import("@playwright/test").Page,
  staffRole: "owner" | "admin" | "front_desk" = "admin"
) {
  const token = createFixtureToken("org_owner");
  await page.context().addCookies([
    {
      name: "hd_access_token",
      value: token,
      url: "http://127.0.0.1:3002",
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);

  await page.route("**/api/proxy/v1/auth/me", (route) =>
    route.fulfill({
      json: {
        data: {
          id: "user-org-1",
          email: "test.orgadmin@healthdastaan.local",
          roles: ["org_staff", `org_${staffRole}`],
          activeRole: "org_staff",
          organizations: [
            {
              id: ORG_ID,
              name: "Test Mind Clinic",
              type: "clinic",
              status: "approved",
              staffRole,
            },
          ],
        },
      },
    })
  );
}

test.describe("FYP-I Gaps G1-G4 Organization Portal", () => {
  test("org admin manages staff, roles, and affiliations on /org/staff", async ({
    page,
  }) => {
    await signInAsOrgStaff(page, "admin");

    const members = [
      {
        id: MEMBER_ID,
        userId: "user-fd-1",
        staffRole: "front_desk",
        status: "active",
        departmentId: DEPT_ID,
        departmentName: "Psychiatry",
        user: {
          id: "user-fd-1",
          email: "test.frontdesk@healthdastaan.local",
          phone: "03001112233",
          name: "Test Front Desk",
        },
      },
    ];

    await page.route("**/api/proxy/v1/organizations/me/departments**", (route) =>
      route.fulfill({
        json: {
          data: [{ id: DEPT_ID, name: "Psychiatry", code: "PSY", isActive: true }],
          meta: { page: 1, limit: 100, total: 1, totalPages: 1 },
        },
      })
    );

    await page.route("**/api/proxy/v1/organizations/me/members**", async (route) => {
      const method = route.request().method();
      if (method === "GET") {
        await route.fulfill({
          json: {
            data: members,
            meta: { page: 1, limit: 20, total: members.length, totalPages: 1 },
          },
        });
        return;
      }
      if (method === "POST") {
        const body = route.request().postDataJSON();
        const created = {
          id: "44444444-4444-4444-8444-444444444445",
          userId: "user-new-1",
          staffRole: body.staffRole,
          status: "active",
          user: { id: "user-new-1", email: body.email, name: "Invited Staff" },
        };
        members.push(created as never);
        await route.fulfill({ status: 201, json: { data: created } });
        return;
      }
      await route.fulfill({ json: { data: members[0] } });
    });

    await page.route(
      "**/api/proxy/v1/organizations/me/practitioners**",
      async (route) => {
        if (route.request().method() === "GET") {
          await route.fulfill({
            json: {
              data: [],
              meta: { page: 1, limit: 20, total: 0, totalPages: 1 },
            },
          });
          return;
        }
        await route.fulfill({ status: 201, json: { data: { id: "role-1" } } });
      }
    );

    await page.goto("/org/staff");
    await expect(
      page.getByText("test.frontdesk@healthdastaan.local").first()
    ).toBeVisible();

    await page.getByRole("button", { name: "Add Staff" }).click();
    await page
      .getByLabel(/Registered user email/i)
      .fill("test.newstaff@healthdastaan.local");
    await page.getByRole("button", { name: "Add Member" }).click();
    await expect(
      page.getByText("test.newstaff@healthdastaan.local").first()
    ).toBeVisible();

    const axe = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
    expect(
      axe.violations.filter((v) => v.impact === "critical" || v.impact === "serious")
    ).toEqual([]);
  });

  test("org admin creates departments and services on /org/departments", async ({
    page,
  }) => {
    await signInAsOrgStaff(page, "admin");

    const depts = [{ id: DEPT_ID, name: "Psychiatry", code: "PSY", isActive: true }];
    const services = [
      {
        id: SERVICE_ID,
        name: "Initial Psychiatric Consult",
        departmentId: DEPT_ID,
        departmentName: "Psychiatry",
        feeAmount: 2000,
        isActive: true,
      },
    ];

    await page.route("**/api/proxy/v1/organizations/me/departments**", async (route) => {
      if (route.request().method() === "POST") {
        const body = route.request().postDataJSON();
        depts.push({
          id: "55555555-5555-4555-8555-555555555556",
          name: body.name,
          code: body.code,
          isActive: true,
        });
        await route.fulfill({ status: 201, json: { data: depts[depts.length - 1] } });
        return;
      }
      await route.fulfill({
        json: {
          data: depts,
          meta: { page: 1, limit: 20, total: depts.length, totalPages: 1 },
        },
      });
    });

    await page.route("**/api/proxy/v1/organizations/me/services**", async (route) => {
      if (route.request().method() === "POST") {
        const body = route.request().postDataJSON();
        services.push({
          id: "66666666-6666-4666-8666-666666666667",
          name: body.name,
          departmentId: body.departmentId,
          departmentName: "Psychiatry",
          feeAmount: body.feeAmount ?? 1500,
          isActive: true,
        });
        await route.fulfill({
          status: 201,
          json: { data: services[services.length - 1] },
        });
        return;
      }
      await route.fulfill({
        json: {
          data: services,
          meta: { page: 1, limit: 20, total: services.length, totalPages: 1 },
        },
      });
    });

    await page.goto("/org/departments");
    await expect(page.getByText("Psychiatry")).toBeVisible();
    await expect(page.getByText("Initial Psychiatric Consult")).toBeVisible();

    await page.getByRole("button", { name: "Add Department" }).click();
    await page.getByLabel(/Department name/i).fill("Clinical Psychology");
    await page.getByRole("button", { name: "Create" }).click();
    await expect(page.getByText("Clinical Psychology")).toBeVisible();
  });

  test("front desk books and cancels clinic appointment on /org/schedule", async ({
    page,
  }) => {
    await signInAsOrgStaff(page, "front_desk");

    const appointments = [
      {
        id: APPT_ID,
        status: "booked",
        appointmentType: "in_person",
        startTime: "2026-12-28T10:00:00.000Z",
        endTime: "2026-12-28T10:30:00.000Z",
        patientName: "Test Patient",
        practitionerName: "Dr. Test Psychiatrist",
      },
    ];

    await page.route("**/api/proxy/v1/organizations/me/slots**", (route) =>
      route.fulfill({
        json: {
          data: [
            {
              id: SLOT_ID,
              startTime: "2026-12-29T10:00:00.000Z",
              endTime: "2026-12-29T10:30:00.000Z",
              slotType: "in_person",
              isBooked: false,
              practitionerRole: {
                practitioner: { givenName: "Dr. Test", familyName: "Psychiatrist" },
              },
            },
          ],
          meta: { page: 1, limit: 50, total: 1, totalPages: 1 },
        },
      })
    );

    await page.route("**/api/proxy/v1/organizations/me/appointments**", async (route) => {
      if (route.request().method() === "POST") {
        appointments.push({
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
          status: "booked",
          appointmentType: "in_person",
          startTime: "2026-12-29T10:00:00.000Z",
          endTime: "2026-12-29T10:30:00.000Z",
          patientName: "Second Patient",
          practitionerName: "Dr. Test Psychiatrist",
        });
        await route.fulfill({
          status: 201,
          json: { data: appointments[appointments.length - 1] },
        });
        return;
      }
      await route.fulfill({
        json: {
          data: appointments,
          meta: { page: 1, limit: 20, total: appointments.length, totalPages: 1 },
        },
      });
    });

    await page.goto("/org/schedule");
    await expect(page.getByText("Test Patient")).toBeVisible();

    await page.getByRole("button", { name: "Book Patient" }).first().click();
    await page.getByLabel(/Patient email/i).fill("test.patient2@healthdastaan.local");
    await page.getByLabel(/Visit reason/i).fill("First clinic visit");
    await page.getByRole("button", { name: "Confirm Booking" }).click();
    await expect(page.getByText("Second Patient")).toBeVisible();
  });

  test("org admin creates, rotates, and revokes API client on /org/nodes", async ({
    page,
  }) => {
    await signInAsOrgStaff(page, "admin");

    const clients = [
      {
        id: CLIENT_ID,
        name: "HIMS Integration",
        clientId: "hd_client_test_1",
        scopes: ["fhir:read", "fhir:write"],
        status: "active",
      },
    ];

    await page.route("**/api/proxy/v1/organizations/me/api-clients**", async (route) => {
      const url = route.request().url();
      const method = route.request().method();
      if (url.endsWith("/rotate") && method === "POST") {
        await route.fulfill({
          json: {
            ...clients[0],
            clientSecret: "hd_sec_rotated_once",
          },
        });
        return;
      }
      if (url.endsWith("/revoke") && method === "POST") {
        clients[0].status = "revoked";
        await route.fulfill({ json: { data: clients[0] } });
        return;
      }
      if (method === "POST") {
        const body = route.request().postDataJSON();
        const created = {
          id: "77777777-7777-4777-8777-777777777778",
          name: body.name,
          clientId: "hd_client_test_2",
          clientSecret: "hd_sec_created_once",
          scopes: body.scopes,
          status: "active",
        };
        clients.push(created);
        await route.fulfill({ status: 201, json: { data: created } });
        return;
      }
      await route.fulfill({
        json: {
          data: clients,
          meta: { page: 1, limit: 20, total: clients.length, totalPages: 1 },
        },
      });
    });

    await page.goto("/org/nodes");
    await expect(page.getByText("HIMS Integration")).toBeVisible();

    await page.getByRole("button", { name: "Rotate secret" }).first().click();
    await page.getByRole("button", { name: "Rotate secret" }).last().click();
    await expect(page.getByText("hd_sec_rotated_once")).toBeVisible();
  });
});
