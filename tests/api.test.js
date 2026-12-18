import { describe, expect, it, vi } from 'vitest';
import { convertTemperature, parseValue } from '../src/api.js';

describe('parseValue', () => {
  it('разбирает целое число', () => {
    expect(parseValue('100')).toBe(100);
  });

  it('принимает запятую как десятичный разделитель', () => {
    expect(parseValue('36,6')).toBe(36.6);
  });

  it('разбирает отрицательное число с пробелами', () => {
    expect(parseValue('  -5 ')).toBe(-5);
  });

  it('для пустой строки возвращает null', () => {
    expect(parseValue('')).toBeNull();
  });

  it('для текста возвращает null', () => {
    expect(parseValue('abc')).toBeNull();
  });
});

describe('convertTemperature', () => {
  it('отправляет правильный запрос и возвращает ответ сервера', async () => {
    const answer = { value: 100, source: 'C', target: 'F', result: 212 };
    const fakeFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => answer,
    });

    const data = await convertTemperature('http://server:8000', 100, 'C', 'F', fakeFetch);

    expect(fakeFetch).toHaveBeenCalledWith('http://server:8000/convert?value=100&from=C&to=F');
    expect(data).toEqual(answer);
  });

  it('выбрасывает ошибку с текстом сервера при коде 400', async () => {
    const fakeFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Параметр value должен быть числом' }),
    });

    await expect(
      convertTemperature('http://server:8000', 1, 'C', 'F', fakeFetch),
    ).rejects.toThrow('Параметр value должен быть числом');
  });

  it('если в ответе нет текста ошибки, называет код ответа', async () => {
    const fakeFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    });

    await expect(
      convertTemperature('http://server:8000', 1, 'C', 'F', fakeFetch),
    ).rejects.toThrow('Ошибка сервера: 500');
  });
});