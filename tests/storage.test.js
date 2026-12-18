import { beforeEach, describe, expect, it } from 'vitest';
import { loadAddress, normalizeAddress, saveAddress } from '../src/storage.js';

describe('normalizeAddress', () => {
  it('добавляет http:// к адресу без протокола', () => {
    expect(normalizeAddress('localhost:8000')).toBe('http://localhost:8000');
  });

  it('не меняет протокол, если он указан', () => {
    expect(normalizeAddress('https://example.com')).toBe('https://example.com');
  });

  it('убирает пробелы и слэши в конце', () => {
    expect(normalizeAddress('  http://192.168.0.101:8000/  ')).toBe('http://192.168.0.101:8000');
  });

  it('для пустой строки возвращает пустую строку', () => {
    expect(normalizeAddress('   ')).toBe('');
  });
});

describe('saveAddress и loadAddress', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('если адрес не сохранён, возвращает пустую строку', () => {
    expect(loadAddress()).toBe('');
  });

  it('возвращает ранее сохранённый адрес', () => {
    saveAddress('http://localhost:8000');
    expect(loadAddress()).toBe('http://localhost:8000');
  });

  it('хранит адрес в localStorage', () => {
    saveAddress('http://localhost:8000');
    expect(localStorage.getItem('serverAddress')).toBe('http://localhost:8000');
  });
});