/**
 * TechNova Hardware — Transformación dinámica XML + XSLT en catalog.html
 */
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("catalogo-container");
  if (!container) return;

  const filterButtons = document.querySelectorAll(".filter-btn");
  const viewButtons = document.querySelectorAll(".view-btn");
  const stockCheckbox = document.getElementById("filtro-stock");
  const sortSelect = document.getElementById("orden-catalogo");

  const state = {
    categoria: "todas",
    soloStock: "no",
    orden: "defecto",
    vista: "tarjetas"
  };

  let xmlDoc = null;
  let xslDoc = null;

  const showError = (title, message) => {
    container.innerHTML = "";
    const box = document.createElement("div");
    box.className = "alert-box alert-box--error";
    box.setAttribute("role", "alert");

    const heading = document.createElement("h3");
    heading.textContent = title;
    heading.style.marginTop = "0";

    const paragraph = document.createElement("p");
    paragraph.textContent = message;
    paragraph.style.marginBottom = "0";

    box.append(heading, paragraph);
    container.appendChild(box);
  };

  const renderXslt = () => {
    if (!xmlDoc || !xslDoc) return;

    if (typeof XSLTProcessor === "undefined") {
      showError(
        "Navegador sin soporte XSLTProcessor",
        "Tu navegador actual no soporta XSLTProcessor en JavaScript. Abre datos.xml directamente o usa un navegador moderno."
      );
      return;
    }

    try {
      const processor = new XSLTProcessor();
      processor.importStylesheet(xslDoc);
      processor.setParameter(null, "categoria", state.categoria);
      processor.setParameter(null, "soloStock", state.soloStock);
      processor.setParameter(null, "orden", state.orden);
      processor.setParameter(null, "vista", state.vista);

      const fragment = processor.transformToFragment(xmlDoc, document);
      if (!fragment) {
        throw new Error("La transformación XSLT no devolvió nodos.");
      }

      container.innerHTML = "";
      container.appendChild(fragment);
    } catch (error) {
      showError("Error al transformar XML con XSLT", error.message);
    }
  };

  const parseXmlString = (rawText, label) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawText, "application/xml");
    const parseError = doc.querySelector("parsererror");
    if (parseError) {
      throw new Error(`Error de sintaxis XML en ${label}: ${parseError.textContent.trim()}`);
    }
    return doc;
  };

  const loadCatalog = async () => {
    if (window.location.protocol === "file:") {
      showError(
        "Se requiere un servidor HTTP para cargar XML/XSLT",
        "Por seguridad del navegador (CORS en file://), abre este proyecto mediante un servidor local (por ejemplo Live Server o PowerShell) o directamente desde GitHub Pages."
      );
      return;
    }

    try {
      const [xmlResponse, xslResponse] = await Promise.all([
        fetch("datos.xml"),
        fetch("catalogo.xsl")
      ]);

      if (!xmlResponse.ok) {
        throw new Error(`No se pudo cargar datos.xml (HTTP ${xmlResponse.status}).`);
      }
      if (!xslResponse.ok) {
        throw new Error(`No se pudo cargar catalogo.xsl (HTTP ${xslResponse.status}).`);
      }

      const [xmlText, xslText] = await Promise.all([
        xmlResponse.text(),
        xslResponse.text()
      ]);

      xmlDoc = parseXmlString(xmlText, "datos.xml");
      xslDoc = parseXmlString(xslText, "catalogo.xsl");
      renderXslt();
    } catch (error) {
      showError("No fue posible inicializar el catálogo dinámico", error.message);
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.categoria = btn.dataset.categoria || "todas";
      filterButtons.forEach((other) => {
        const active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
      renderXslt();
    });
  });

  viewButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vista = btn.dataset.vista || "tarjetas";
      viewButtons.forEach((other) => {
        const active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
      renderXslt();
    });
  });

  if (stockCheckbox) {
    stockCheckbox.addEventListener("change", () => {
      state.soloStock = stockCheckbox.checked ? "si" : "no";
      renderXslt();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      state.orden = sortSelect.value;
      renderXslt();
    });
  }

  loadCatalog();
});
