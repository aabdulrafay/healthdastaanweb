export function rememberRegistration(
  id: string,
  identifier: string,
  retryAfterSeconds: number
) {
  if (!id) return;
  sessionStorage.setItem(
    "hd_registration_challenge",
    JSON.stringify({ id, identifier, availableAt: Date.now() + retryAfterSeconds * 1000 })
  );
}
