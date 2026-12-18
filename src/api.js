// Превращает текст из поля ввода в число.
// Принимает и запятую ("36,6"). Если это не число, вернёт null.
export function parseValue(text) {
  const clean = String(text).trim().replace(',', '.');
  if (clean === '') {
    return null;
  }
  const number = Number(clean);
  return Number.isFinite(number) ? number : null;
}

// Отправляет запрос GET /convert и возвращает ответ сервера.
// Если сервер ответил ошибкой, выбрасывает Error с текстом из поля error.
export async function convertTemperature(baseUrl, value, from, to, fetchFn = fetch) {
  const params = new URLSearchParams({ value: String(value), from, to });
  const response = await fetchFn(`${baseUrl}/convert?${params}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || `Ошибка сервера: ${response.status}`);
  }
  return data;
}