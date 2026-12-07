const API_URL = 'http://127.0.0.1:2200/predict';

const form = document.getElementById('predictForm');
const btn = document.getElementById('submitBtn');
const formError = document.getElementById('formError');
const panels = {
  empty: document.getElementById('resultEmpty'),
  loading: document.getElementById('resultLoading'),
  done: document.getElementById('resultDone'),
};
const intFields = ['age', 'daily_unlocked', 'stress_level'];
const stressOut = document.getElementById('stressOut');

form.stress_level.addEventListener('input', e => (stressOut.textContent = e.target.value));

function show(name) {
  Object.entries(panels).forEach(([k, el]) => (el.hidden = k !== name));
}

function clearErrors() {
  formError.hidden = true;
  form.querySelectorAll('.err').forEach(e => (e.textContent = ''));
  form.querySelectorAll('.invalid').forEach(e => e.classList.remove('invalid'));
}

function setFieldError(name, msg) {
  const input = form.elements[name];
  if (!input) return false;
  input.classList.add('invalid');
  input.parentElement.querySelector('.err').textContent = msg;
  return true;
}

function showFormError(msg) {
  formError.textContent = msg;
  formError.hidden = false;
}

function readForm() {
  const data = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    data[el.name] = intFields.includes(el.name) ? parseInt(el.value, 10)
      : el.type === 'number' ? parseFloat(el.value) : el.value;
  }
  return data;
}

function clientValidate(data) {
  let ok = true;
  for (const el of form.querySelectorAll('input[type=number]')) {
    const v = el.value.trim();
    if (v === '' || Number.isNaN(Number(v))) { setFieldError(el.name, 'Enter a number.'); ok = false; continue; }
    if (el.min !== '' && Number(v) < Number(el.min)) { setFieldError(el.name, `Must be at least ${el.min}.`); ok = false; }
    else if (el.max !== '' && Number(v) > Number(el.max)) { setFieldError(el.name, `Must be ${el.max} or less.`); ok = false; }
  }
  return ok;
}

function describe(score) {
  if (score >= 8) return ['Strong wellbeing', 'Habits and lifestyle point to a healthy balance.', '#2a9d6a'];
  if (score >= 6.5) return ['Good wellbeing', 'Mostly healthy, with some room to improve.', '#2a7f86'];
  if (score >= 5) return ['Moderate wellbeing', 'Mixed signals. Sleep, stress and screen time are worth a look.', '#c98a1b'];
  return ['Needs attention', 'Several habits are linked with lower wellbeing in this data.', '#b8452f'];
}

function renderScore(score) {
  const [band, text, color] = describe(score);
  document.getElementById('scoreBand').textContent = band;
  document.getElementById('scoreText').textContent = text;
  const fill = document.getElementById('gaugeFill');
  fill.style.stroke = color;
  fill.style.strokeDashoffset = 100;
  show('done');
  const pct = Math.min(Math.max(score / 10, 0), 1) * 100;
  requestAnimationFrame(() => requestAnimationFrame(() => (fill.style.strokeDashoffset = 100 - pct)));

  const out = document.getElementById('scoreValue');
  const start = performance.now();
  const tick = now => {
    const t = Math.min((now - start) / 1000, 1);
    out.textContent = (score * (1 - Math.pow(1 - t, 3))).toFixed(1);
    if (t < 1) requestAnimationFrame(tick);
    else out.textContent = score.toFixed(1);
  };
  requestAnimationFrame(tick);
  document.getElementById('result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  clearErrors();
  const data = readForm();
  if (!clientValidate(data)) { showFormError('Fix the highlighted fields and try again.'); return; }

  btn.disabled = true;
  btn.textContent = 'Predicting…';
  show('loading');

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    let body = null;
    try { body = await res.json(); } catch { /* non-JSON body */ }

    if (res.status === 422 && Array.isArray(body?.detail)) {
      const unmatched = [];
      body.detail.forEach(d => {
        const field = d.loc?.[d.loc.length - 1];
        if (!setFieldError(field, d.msg)) unmatched.push(d.msg);
      });
      showFormError(unmatched.length ? unmatched.join(' ') : 'The server rejected some values. Check the highlighted fields.');
      show('empty');
      return;
    }
    if (!res.ok) {
      showFormError(res.status >= 500
        ? 'The prediction service hit an error. Check the FastAPI terminal for details, then try again.'
        : `Request failed (${res.status}). ${typeof body?.detail === 'string' ? body.detail : ''}`);
      show('empty');
      return;
    }
    const score = Number(body?.predicted_mental_health_score);
    if (Number.isNaN(score)) throw new Error('Unexpected response');
    renderScore(score);
  } catch (err) {
    showFormError(`Could not reach the API at ${API_URL}. Make sure uvicorn is running on port 2200.`);
    show('empty');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Predict mental health score';
  }
});
