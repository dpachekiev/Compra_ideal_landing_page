// Formulario de contacto (#lead-form): valida, envía a la planilla de Google y muestra la confirmación.
// FORM_ENDPOINT: URL de la "aplicación web" de Google Apps Script (ver formulario/README.md). Vacía = no envía.
var FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyPxzeJJPVulwwSLwsWn-tsKjbntTKhZuHr3A49fxuDKase0mHWKjJR3sYhNmiXuo4hnA/exec';

(function () {
  var form = document.getElementById('lead-form');
  if (!form) return;
  var ok = document.querySelector('.form-ok');
  var status = form.querySelector('.form-status');
  var btn = form.querySelector('button[type="submit"]');

  // Cada regla devuelve el mensaje de error, o '' si el campo está bien.
  var rules = {
    nombre: function (v) { return v.length < 3 ? 'Escribí tu nombre y apellido.' : (v.split(/\s+/).length < 2 ? 'Sumá tu apellido.' : ''); },
    whatsapp: function (v) {
      var d = v.replace(/\D/g, '');
      if (!v) return 'Necesitamos tu WhatsApp para contactarte.';
      return d.length < 8 || d.length > 15 ? 'Revisá el número: con código de área, por ejemplo 261 555-1234.' : '';
    },
    email: function (v, el) { return v && el.validity.typeMismatch ? 'Revisá el correo (por ejemplo, nombre@gmail.com).' : ''; },
    tipo: function (v) { return v ? '' : 'Elegí el tipo de negocio.'; },
    localidad: function (v) { return v.length < 2 ? 'Escribí tu localidad.' : ''; }
  };

  function check(name) {
    var el = form.elements[name];
    var msg = rules[name](el.value.trim(), el);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    document.getElementById('e-' + name).textContent = msg;
    return !msg;
  }

  Object.keys(rules).forEach(function (name) {
    var el = form.elements[name];
    // Revalida mientras escribe solo si ya estaba marcado con error; al salir del campo, si tiene algo escrito.
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(name); });
    el.addEventListener('blur', function () { if (el.value.trim()) check(name); });
    if (el.tagName === 'SELECT') el.addEventListener('change', function () { check(name); });
  });

  function done() {
    form.hidden = true;
    ok.hidden = false;
    ok.focus();
    ok.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.textContent = '';
    var bad = Object.keys(rules).filter(function (name) { return !check(name); });
    if (bad.length) { form.elements[bad[0]].focus(); return; }
    if (form.elements.website.value) { done(); return; } // bot: se descarta sin avisar

    if (!FORM_ENDPOINT) {
      status.textContent = 'El formulario todavía no está conectado. Probá más tarde.';
      console.warn('contacto.js: falta configurar FORM_ENDPOINT');
      return;
    }

    var data = new URLSearchParams();
    ['nombre', 'negocio', 'whatsapp', 'email', 'tipo', 'localidad'].forEach(function (n) { data.append(n, form.elements[n].value.trim()); });
    data.append('intereses', [].map.call(form.querySelectorAll('input[name="intereses"]:checked'), function (c) { return c.value; }).join(', '));
    data.append('website', form.elements.website.value);

    btn.disabled = true;
    var label = btn.textContent;
    btn.textContent = 'Enviando…';
    // no-cors: Apps Script no devuelve encabezados CORS en todos los casos; si la red responde, el envío llegó.
    fetch(FORM_ENDPOINT, { method: 'POST', mode: 'no-cors', body: data })
      .then(done)
      .catch(function () { status.textContent = 'No pudimos enviar tus datos. Revisá tu conexión e intentá de nuevo.'; })
      .finally(function () { btn.disabled = false; btn.textContent = label; });
  });
})();
