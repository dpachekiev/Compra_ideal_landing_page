// Recibe los envíos del formulario de contacto de la landing (web/js/contacto.js) y los agrega a la hoja "Contactos".
// Se pega en Extensiones > Apps Script de la planilla y se implementa como aplicación web (ver README.md).

var HOJA = 'Contactos';
var COLUMNAS = ['Fecha', 'Nombre y apellido', 'Negocio', 'WhatsApp', 'Correo', 'Tipo de negocio', 'Localidad', 'Intereses'];
var TIPOS = ['Almacén', 'Kiosco', 'Despensa', 'Minimercado', 'Autoservicio', 'Supermercado', 'Mayorista', 'Revendedor', 'Emprendedor', 'Otro'];

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.website) return respuesta(true);                 // trampa para bots completada: se descarta

  // Validación del lado del servidor: el formulario valida, pero cualquiera puede mandar un POST directo.
  var nombre = limpiar(p.nombre, 80), whatsapp = limpiar(p.whatsapp, 25), localidad = limpiar(p.localidad, 80);
  var tipo = TIPOS.indexOf(p.tipo) >= 0 ? p.tipo : '';
  var digitos = whatsapp.replace(/\D/g, '').length;
  if (nombre.length < 3 || !tipo || localidad.length < 2 || digitos < 8 || digitos > 15) return respuesta(false);

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);                                  // evita que dos envíos simultáneos pisen la misma fila
  try {
    var libro = SpreadsheetApp.getActiveSpreadsheet();
    var hoja = libro.getSheetByName(HOJA) || libro.insertSheet(HOJA);
    if (hoja.getLastRow() === 0) hoja.appendRow(COLUMNAS);
    hoja.appendRow([new Date(), nombre, limpiar(p.negocio, 80), whatsapp, limpiar(p.email, 120), tipo, localidad, limpiar(p.intereses, 300)]);
  } finally {
    lock.releaseLock();
  }
  return respuesta(true);
}

// Recorta el texto y evita que la planilla lo interprete como fórmula (=, +, -, @ al principio).
function limpiar(valor, max) {
  var v = String(valor || '').trim().slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function respuesta(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
