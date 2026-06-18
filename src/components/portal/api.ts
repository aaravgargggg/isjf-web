export async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const contentType = response.headers.get("content-type");
  const body = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    let message = "Request failed.";
    if (typeof body === "object" && body && "error" in body) {
      message = String(body.error);
      if (typeof body === "object" && body && "details" in body && body.details) {
        message += ` ${JSON.stringify((body as any).details)}`;
      }
    }
    throw new Error(message);
  }

  return body as T;
}
