export class BackendError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "BackendError";
  }
}

export async function requestJson<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, init);
  } catch (error) {
    throw new BackendError(
      error instanceof Error
        ? error.message
        : "Could not connect to the backend",
    );
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new BackendError(
      detail || `Backend returned HTTP ${response.status}`,
      response.status,
    );
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
