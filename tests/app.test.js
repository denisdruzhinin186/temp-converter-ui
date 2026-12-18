import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initApp } from '../src/app.js';

const ADDRESS_KEY = 'serverAddress';

// Создаёт страницу и возвращает нужные элементы
function setup(fetchFn) {
  document.body.innerHTML = '<div id="app"></div>';
  const root = document.querySelector('#app');
  initApp(root, fetchFn);
  return {
    address: root.querySelector('#address'),
    save: root.querySelector('#save'),
    form: root.querySelector('#form'),
    value: root.querySelector('#value'),
    from: root.querySelector('#from'),
    to: root.querySelector('#to'),
    message: root.querySelector('#message'),
  };
}

// Имитирует нажатие кнопки «Перевести»
function submit(form) {
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

describe('интерфейс', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('при запуске подставляет сохранённый адрес', () => {
    localStorage.setItem(ADDRESS_KEY, 'http://192.168.0.101:8000');
    const page = setup(vi.fn());
    expect(page.address.value).toBe('http://192.168.0.101:8000');
  });

  it('сохраняет адрес в localStorage по кнопке', () => {
    const page = setup(vi.fn());
    page.address.value = 'localhost:8000';
    page.save.click();

    expect(localStorage.getItem(ADDRESS_KEY)).toBe('http://localhost:8000');
    expect(page.address.value).toBe('http://localhost:8000');
    expect(page.message.textContent).toBe('Адрес сохранён');
  });

  it('не сохраняет пустой адрес', () => {
    const page = setup(vi.fn());
    page.address.value = '   ';
    page.save.click();

    expect(localStorage.getItem(ADDRESS_KEY)).toBeNull();
    expect(page.message.textContent).toBe('Введите адрес сервера');
  });

  it('просит указать адрес, если он не сохранён', () => {
    const fakeFetch = vi.fn();
    const page = setup(fakeFetch);
    page.value.value = '100';
    submit(page.form);

    expect(page.message.textContent).toBe('Сначала укажите и сохраните адрес сервера');
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it('просит ввести число, если температура введена неверно', () => {
    localStorage.setItem(ADDRESS_KEY, 'http://server:8000');
    const fakeFetch = vi.fn();
    const page = setup(fakeFetch);
    page.value.value = 'abc';
    submit(page.form);

    expect(page.message.textContent).toBe('Введите температуру числом');
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it('показывает результат перевода', async () => {
    localStorage.setItem(ADDRESS_KEY, 'http://server:8000');
    const fakeFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ value: 100, source: 'C', target: 'F', result: 212 }),
    });
    const page = setup(fakeFetch);
    page.value.value = '100';
    submit(page.form);

    await vi.waitFor(() => {
      expect(page.message.textContent).toBe('100 °C = 212 °F');
    });
    expect(fakeFetch).toHaveBeenCalledWith('http://server:8000/convert?value=100&from=C&to=F');
  });

  it('передаёт выбранные шкалы в запрос', async () => {
    localStorage.setItem(ADDRESS_KEY, 'http://server:8000');
    const fakeFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ value: 0, source: 'K', target: 'C', result: -273.15 }),
    });
    const page = setup(fakeFetch);
    page.value.value = '0';
    page.from.value = 'K';
    page.to.value = 'C';
    submit(page.form);

    await vi.waitFor(() => {
      expect(fakeFetch).toHaveBeenCalledWith('http://server:8000/convert?value=0&from=K&to=C');
    });
  });

  it('показывает ошибку, которую вернул сервер', async () => {
    localStorage.setItem(ADDRESS_KEY, 'http://server:8000');
    const fakeFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Параметр value должен быть числом' }),
    });
    const page = setup(fakeFetch);
    page.value.value = '5';
    submit(page.form);

    await vi.waitFor(() => {
      expect(page.message.textContent).toBe('Параметр value должен быть числом');
    });
  });

  it('сообщает, если сервер недоступен', async () => {
    localStorage.setItem(ADDRESS_KEY, 'http://server:8000');
    const fakeFetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    const page = setup(fakeFetch);
    page.value.value = '5';
    submit(page.form);

    await vi.waitFor(() => {
      expect(page.message.textContent).toContain('Не удалось связаться с сервером');
    });
  });
});