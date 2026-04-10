const elPrevious = document.getElementById('display-previous');
const elCurrent  = document.getElementById('display-current');
const elResult   = document.getElementById('display-result');
const opBtns     = document.querySelectorAll('.btn-operator');

const state = {
  current:      '0',
  previous:     null,
  operator:     null,
  resetOnInput: false,
};

const ops = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => b === 0 ? null : a / b,
};

const keyMap = {
  '0': () => inputNumber('0'), '1': () => inputNumber('1'),
  '2': () => inputNumber('2'), '3': () => inputNumber('3'),
  '4': () => inputNumber('4'), '5': () => inputNumber('5'),
  '6': () => inputNumber('6'), '7': () => inputNumber('7'),
  '8': () => inputNumber('8'), '9': () => inputNumber('9'),
  '.':      inputDecimal,
  '+':      () => inputOperator('+'),
  '-':      () => inputOperator('-'),
  '*':      () => inputOperator('*'),
  '/':      () => inputOperator('/'),
  'Enter':  calculate,
  '=':      calculate,
  'Escape': clearAll,
  '%':      percent,
};

// ── Helpers ───────────────────────────────────────────────────────────────────

const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };

function fmt(value) {
  return value.length > 12 ? parseFloat(value).toExponential(5) : value;
}

function render() {
  elCurrent.textContent  = fmt(state.current);
  elPrevious.textContent = state.previous !== null
    ? `${fmt(state.previous)} ${opSymbols[state.operator] ?? ''}`
    : '';
}

function renderResult(value) {
  elResult.textContent = value !== null ? `= ${fmt(value)}` : '';
}

function highlightOperator(op) {
  opBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.value === op));
}

// ── Handlers ──────────────────────────────────────────────────────────────────

function inputNumber(value) {
  state.current = state.resetOnInput
    ? value
    : (state.current === '0' ? value : state.current + value);
  state.resetOnInput = false;
  renderResult(null);
  render();
}

function inputDecimal() {
  if (state.resetOnInput) {
    state.current      = '0.';
    state.resetOnInput = false;
  } else if (!state.current.includes('.')) {
    state.current += '.';
  }
  render();
}

function inputOperator(op) {
  if (state.operator && !state.resetOnInput) calculate();
  state.previous     = state.current;
  state.operator     = op;
  state.resetOnInput = true;
  renderResult(null);
  render();
  highlightOperator(op);
}

function calculate() {
  if (!state.operator || state.previous === null) return;

  const fn     = ops[state.operator];
  const result = fn(parseFloat(state.previous), parseFloat(state.current));
  const display = result === null ? 'Error' : String(parseFloat(result.toFixed(10)));

  renderResult(display === 'Error' ? null : display);
  elResult.textContent = display === 'Error' ? 'Error' : `= ${fmt(display)}`;

  state.current      = display;
  state.previous     = null;
  state.operator     = null;
  state.resetOnInput = true;

  render();
  highlightOperator(null);
}

function clearAll() {
  Object.assign(state, { current: '0', previous: null, operator: null, resetOnInput: false });
  renderResult(null);
  render();
  highlightOperator(null);
}

function toggleSign() {
  if (state.current === '0' || state.current === 'Error') return;
  state.current = state.current.startsWith('-')
    ? state.current.slice(1)
    : '-' + state.current;
  render();
}

function percent() {
  if (state.current === 'Error') return;
  state.current = String(parseFloat(state.current) / 100);
  render();
}

// ── Events ────────────────────────────────────────────────────────────────────

const actionMap = {
  number:   ({ value }) => inputNumber(value),
  decimal:  ()          => inputDecimal(),
  operator: ({ value }) => inputOperator(value),
  equals:   ()          => calculate(),
  clear:    ()          => clearAll(),
  sign:     ()          => toggleSign(),
  percent:  ()          => percent(),
};

document.querySelector('.keypad').addEventListener('click', e => {
  const btn = e.target.closest('.btn');
  if (!btn) return;
  actionMap[btn.dataset.action]?.(btn.dataset);
});

document.addEventListener('keydown', e => {
  if (e.key === '/') e.preventDefault();
  keyMap[e.key]?.();
});
