const KEY = 'serverAddress';

// Приводит адрес к единому виду:
// "localhost:8000/" -> "http://localhost:8000"
export function normalizeAddress(input) {
  let address = String(input).trim();
  if (address === '') {
    return '';
  }
  if (!/^https?:\/\//i.test(address)) {
    address = `http://${address}`;
  }
  return address.replace(/\/+$/, '');
}

// Сохраняет адрес в localStorage
export function saveAddress(address, storage = localStorage) {
  storage.setItem(KEY, address);
}

// Читает адрес из localStorage (если его нет, вернёт пустую строку)
export function loadAddress(storage = localStorage) {
  return storage.getItem(KEY) || '';
}