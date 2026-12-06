# Formulario de contacto: conectar la planilla de Google

La landing es estática (GitHub Pages), así que los envíos del formulario se guardan en una planilla de Google Sheets
a través de un script de Apps Script. Se hace una sola vez, en unos 5 minutos.

## Pasos

1. Crear una planilla nueva en Google Sheets (por ejemplo, "Compra Ideal - Contactos").
2. En la planilla: **Extensiones → Apps Script**. Borrar lo que haya y pegar el contenido de `apps-script.gs`. Guardar.
3. **Implementar → Nueva implementación** → tipo **Aplicación web**:
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier persona** (hace falta para que el formulario público pueda enviar; nadie puede
     leer la planilla, solo agregar filas a través del script).
   - Autorizar los permisos que pide Google.
4. Copiar la **URL de la aplicación web** (termina en `/exec`).
5. Pegarla en `web/js/contacto.js`, en la primera línea:

   ```js
   var FORM_ENDPOINT = 'https://script.google.com/macros/s/XXXXXXXX/exec';
   ```

6. Commit y publicar de nuevo en GitHub Pages.

Cada envío agrega una fila en la hoja **Contactos** (se crea sola) con fecha, nombre, negocio, WhatsApp, correo, tipo
de negocio, localidad e intereses.

## Antes de publicar

- Completar en `web/privacidad.html` los datos marcados en amarillo: correo de contacto y razón social, CUIT y domicilio.
- Si se cambia el script, hay que hacer **Implementar → Gestionar implementaciones → Editar → Nueva versión**; la URL
  no cambia.
