import { loadAddress, saveAddress, normalizeAddress } from './storage.js';
import { convertTemperature, parseValue } from './api.js';

const SCALES = { C: 'Цельсий (C)', F: 'Фаренгейт (F)', K: 'Кельвин (K)' };

function scaleOptions(selected) {
  return Object.entries(SCALES)
    .map(([code, name]) => {
      const mark = code === selected ? ' selected' : '';
      return `<option value="${code}"${mark}>${name}</option>`;
    })
    .join('');
}

export function initApp(root, fetchFn = (...args) => fetch(...args)) {
  root.innerHTML = `
    <h1>Конвертер температур</h1>

    <section>
      <label for="address">Адрес сервера</label>
      <div class="row">
        <input id="address" type="text" placeholder="localhost:8000" />
        <button id="save" type="button">Сохранить</button>
      </div>
    </section>

    <form id="form">
      <label for="value">Температура</label>
      <input id="value" type="text" placeholder="100" />

      <div class="row">
        <div>
          <label for="from">Из</label>
          <select id="from">${scaleOptions('C')}</select>
        </div>
        <div>
          <label for="to">В</label>
          <select id="to">${scaleOptions('F')}</select>
        </div>
      </div>

      <button type="submit">Перевести</button>
    </form>

    <p id="message" class="message"></p>
  `;

  const addressInput = root.querySelector('#address');
  const saveButton = root.querySelector('#save');
  const form = root.querySelector('#form');
  const valueInput = root.querySelector('#value');
  const fromSelect = root.querySelector('#from');
  const toSelect = root.querySelector('#to');
  const message = root.querySelector('#message');

  function show(text, isError) {
    message.textContent = text;
    message.className = isError ? 'message error' : 'message';
  }

  // При запуске подставляем сохранённый адрес
  addressInput.value = loadAddress();

  saveButton.addEventListener('click', () => {
    const address = normalizeAddress(addressInput.value);
    if (address === '') {
      show('Введите адрес сервера', true);
      return;
    }
    saveAddress(address);
    addressInput.value = address;
    show('Адрес сохранён', false);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const address = loadAddress();
    if (address === '') {
      show('Сначала укажите и сохраните адрес сервера', true);
      return;
    }

    const value = parseValue(valueInput.value);
    if (value === null) {
      show('Введите температуру числом', true);
      return;
    }

    try {
      const data = await convertTemperature(
        address,
        value,
        fromSelect.value,
        toSelect.value,
        fetchFn,
      );
      show(`${data.value} °${data.source} = ${data.result} °${data.target}`, false);
    } catch (error) {
      if (error instanceof TypeError) {
        show('Не удалось связаться с сервером. Проверьте адрес и запуск сервера', true);
      } else {
        show(error.message, true);
      }
    }
  });
}