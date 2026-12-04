# TechNova Hardware — Sitio Web Semántico + Catálogo Dinámico XML/XSLT

Sitio web profesional de 4 páginas diseñado para cumplir al 100% con los requisitos de HTML5 semántico, CSS3 externo avanzado, catálogo dinámico generado desde XML mediante XSLT, validación DTD/XSD y publicación en GitHub Pages.

## Estructura del proyecto

- `index.html` — Página de inicio con presentación, pilares técnicos y diagrama del flujo XML/XSLT.
- `about.html` — Historia, metodología y **tabla de datos accesible** (`<caption>`, `<thead>`, `<tbody>`, `<tfoot>`, `scope="col"`, `scope="row"`, `aria-describedby`) con planes de garantía.
- `catalog.html` — **Catálogo dinámico** que carga `datos.xml` y `catalogo.xsl` mediante `fetch()` + `XSLTProcessor`, permitiendo filtrar por categoría, stock, orden y alternar entre vista de tarjetas y tabla.
- `contact.html` — **Formulario validado** (atributos nativos HTML5 + validación personalizada en JavaScript con mensajes claros, `aria-invalid` y contador de caracteres).
- `css/styles.css` — Hoja de estilos externa con variables CSS (`:root`), Flexbox, CSS Grid, transiciones/animaciones (`@keyframes`) y diseño responsive (móvil, tablet y escritorio).
- `js/main.js`, `js/catalog.js`, `js/contact.js` — Lógica de navegación accesible, transformación XSLT con parámetros dinámicos y validación del formulario.
- `datos.xml` — 8 registros de productos de hardware.
- `catalogo.dtd` y `catalogo.xsd` — Validación estructural y tipada del archivo XML.
- `catalogo.xsl` — Hoja de estilos XSLT 1.0 que genera el catálogo HTML visible en `catalog.html`.
- `assets/img/` — Logotipo e ilustraciones vectoriales SVG locales (sin dependencias externas).
- `.nojekyll` — Evita el procesamiento Jekyll en GitHub Pages para servir los archivos estáticos directamente.

---

## Cómo previsualizar en `localhost` (para probar y tomar capturas del PDF)

> **Importante:** Al usar `fetch()` para cargar `datos.xml` y `catalogo.xsl`, los navegadores bloquean la lectura si abres `catalog.html` directamente con doble clic (`file://`). Úsalo siempre mediante un servidor HTTP local o desde GitHub Pages.

Si no tienes Python ni Node.js instalados, puedes iniciar un servidor local directamente con **PowerShell** en Windows ejecutando este comando dentro de la carpeta del proyecto:

```powershell
cd "C:\Users\Yancarlos\.gemini\antigravity\scratch\technova-web"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:8080/")
$listener.Start()
Write-Host "Servidor activo en http://localhost:8080/index.html (Ctrl+C para detener)"
$mime = @{ ".html"="text/html; charset=utf-8"; ".css"="text/css; charset=utf-8"; ".js"="application/javascript; charset=utf-8"; ".xml"="application/xml; charset=utf-8"; ".xsl"="application/xml; charset=utf-8"; ".dtd"="text/plain; charset=utf-8"; ".xsd"="application/xml; charset=utf-8"; ".svg"="image/svg+xml" }
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $rel = $ctx.Request.Url.AbsolutePath.TrimStart("/")
  if ([string]::IsNullOrEmpty($rel)) { $rel = "index.html" }
  $file = Join-Path (Get-Location) $rel
  if (Test-Path $file -PathType Leaf) {
    $ext = [System.IO.Path]::GetExtension($file).ToLower()
    $ctx.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $ctx.Response.ContentLength64 = $bytes.Length
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } else {
    $ctx.Response.StatusCode = 404
  }
  $ctx.Response.Close()
}
```

Luego abre en tu navegador: `http://localhost:8080/index.html`.

---

## Cómo inicializar Git y publicar en GitHub Pages

En este equipo no se detectó `git` instalado en el sistema. Tienes dos formas sencillas de publicarlo:

### Opción A: Con Git instalado (recomendado para historial de commits frecuentes)

1. Instala Git para Windows (`winget install --id Git.Git -e` o desde git-scm.com) y abre una terminal nueva en la carpeta del proyecto:
   ```bash
   cd "C:\Users\Yancarlos\.gemini\antigravity\scratch\technova-web"
   git init -b main
   ```
2. Realiza commits progresivos como evidencia del proceso de desarrollo:
   ```bash
   git add index.html about.html catalog.html contact.html
   git commit -m "feat: estructura HTML5 semántica de las 4 páginas"

   git add css/styles.css assets/
   git commit -m "style: hoja de estilos externa responsive, variables y animaciones"

   git add datos.xml catalogo.dtd catalogo.xsd catalogo.xsl
   git commit -m "feat: catálogo XML con validación DTD/XSD y transformación XSLT"

   git add js/ README.md .nojekyll
   git commit -m "feat: scripts XSLT, navegación accesible y validación de formulario"
   ```
3. Crea un repositorio público en GitHub (por ejemplo `technova-web`) y sube el código:
   ```bash
   git remote add origin https://github.com/TU-USUARIO/technova-web.git
   git push -u origin main
   ```

### Opción B: Subida directa desde la web de GitHub

1. Crea un repositorio nuevo y público en GitHub (ej. `technova-web`).
2. Haz clic en **Add file -> Upload files** y arrastra todo el contenido de `C:\Users\Yancarlos\.gemini\antigravity\scratch\technova-web` (manteniendo las carpetas `css/`, `js/` y `assets/`).
3. Haz clic en **Commit changes**.

### Activar GitHub Pages

1. Entra en tu repositorio de GitHub y abre **Settings -> Pages**.
2. En **Build and deployment / Source**, elige **Deploy from a branch**.
3. Selecciona la rama **`main`** y carpeta **`/ (root)`**, y pulsa **Save**.
4. Espera 1-2 minutos y abre el enlace generado (`https://TU-USUARIO.github.io/technova-web/`).
5. Verifica que funcionen las 4 páginas (`index.html`, `about.html`, `catalog.html`, `contact.html`) y los filtros dinámicos XML/XSLT en `catalog.html`.
