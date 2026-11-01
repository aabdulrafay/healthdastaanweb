export default function OrganizationAuditsPage() {
  return (
    <div className="rounded-2xl border border-dashed border-[#b8c8dd] bg-white p-10 dark:border-[#1E3046] dark:bg-[#111C2A]">
      <h1 className="text-2xl font-extrabold text-[#002654] dark:text-white">
        Consent and access audits
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[#737781] dark:text-[#94A3B8]">
        Audit records remain append-only and backend-controlled. The organization audit
        endpoint is not included in the supplied API catalog yet.
      </p>
    </div>
  );
}
