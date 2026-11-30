import { type Translator, spanishTranslator } from "@/lib/i18n/translator";

export class APIRequestError extends Error {
  constructor(
    message: string,
    readonly transient: boolean,
  ) {
    super(message);
  }
}

export async function api<T>(
  path: string,
  method = "GET",
  body?: unknown,
  i18n: Translator = spanishTranslator,
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  if (!response.ok)
    throw new APIRequestError(
      i18n(
        typeof data.error === "string"
          ? data.error
          : "No se pudo completar la acción",
      ),
      response.status === 429 || response.status >= 500,
    );
  return data as T;
}

export async function studioAPI<T>(
  path: string,
  method = "GET",
  body?: unknown,
  i18n: Translator = spanishTranslator,
): Promise<T> {
  try {
    return await api<T>(path, method, body, i18n);
  } catch (error) {
    if (error instanceof APIRequestError) throw error;
    throw new APIRequestError(i18n("No se pudo completar la acción"), true);
  }
}
