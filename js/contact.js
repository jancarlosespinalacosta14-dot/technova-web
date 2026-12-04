/**
 * TechNova Hardware — Validación accesible del formulario de contacto
 */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const feedback = document.getElementById("form-feedback");
  const messageField = document.getElementById("mensaje");
  const counterEl = document.getElementById("mensaje-counter");
  const productInput = document.getElementById("codigo-producto");
  const subjectSelect = document.getElementById("asunto");
  const resetBtn = document.getElementById("btn-limpiar");

  const fieldConfigs = [
    {
      id: "nombre",
      errorId: "nombre-error",
      messages: {
        valueMissing: "Ingresa tu nombre completo.",
        tooShort: "El nombre debe tener al menos 3 caracteres."
      }
    },
    {
      id: "correo",
      errorId: "correo-error",
      messages: {
        valueMissing: "Ingresa tu correo electrónico.",
        typeMismatch: "Ingresa una dirección de correo válida (ej. nombre@dominio.com)."
      }
    },
    {
      id: "telefono",
      errorId: "telefono-error",
      messages: {
        patternMismatch: "Usa solo números, espacios, paréntesis, + o - (7 a 20 caracteres)."
      }
    },
    {
      id: "asunto",
      errorId: "asunto-error",
      messages: {
        valueMissing: "Selecciona el motivo de tu consulta."
      }
    },
    {
      id: "codigo-producto",
      errorId: "producto-error",
      messages: {
        patternMismatch: "El código debe seguir el formato TN-000 (ej. TN-001)."
      }
    },
    {
      id: "mensaje",
      errorId: "mensaje-error",
      messages: {
        valueMissing: "Describe los detalles de tu solicitud.",
        tooShort: "El mensaje debe contener al menos 15 caracteres."
      }
    },
    {
      id: "privacidad",
      errorId: "privacidad-error",
      messages: {
        valueMissing: "Debes aceptar el aviso de tratamiento de datos para continuar."
      }
    }
  ];

  // Autocompletar código si viene desde catalog.html?producto=TN-XXX
  const params = new URLSearchParams(window.location.search);
  const requestedProduct = params.get("producto");
  if (requestedProduct && productInput) {
    productInput.value = requestedProduct.toUpperCase();
    if (subjectSelect) {
      subjectSelect.value = "cotizacion";
    }
    if (messageField && !messageField.value) {
      messageField.value = `Solicito cotización y disponibilidad actual del producto ${requestedProduct.toUpperCase()}.`;
    }
  }

  const updateCounter = () => {
    if (!messageField || !counterEl) return;
    counterEl.textContent = `${messageField.value.length} / 500`;
  };

  const getCustomError = (input, messages) => {
    const v = input.validity;
    if (v.valid) return "";
    if (v.valueMissing && messages.valueMissing) return messages.valueMissing;
    if (v.typeMismatch && messages.typeMismatch) return messages.typeMismatch;
    if (v.tooShort && messages.tooShort) return messages.tooShort;
    if (v.patternMismatch && messages.patternMismatch) return messages.patternMismatch;
    return input.validationMessage || "Valor no válido.";
  };

  const validateField = (config) => {
    const input = document.getElementById(config.id);
    const errorEl = document.getElementById(config.errorId);
    if (!input || !errorEl) return true;

    if (input.type !== "checkbox" && input.type !== "select-one") {
      input.value = input.value.trimStart();
    }

    const errorMessage = getCustomError(input, config.messages);
    errorEl.textContent = errorMessage;

    if (errorMessage) {
      input.classList.add("is-invalid");
      input.classList.remove("is-valid");
      input.setAttribute("aria-invalid", "true");
      return false;
    }

    input.classList.remove("is-invalid");
    if (input.value.trim() !== "" || input.checked) {
      input.classList.add("is-valid");
    } else {
      input.classList.remove("is-valid");
    }
    input.setAttribute("aria-invalid", "false");
    return true;
  };

  fieldConfigs.forEach((config) => {
    const input = document.getElementById(config.id);
    if (!input) return;

    const eventName = input.type === "checkbox" || input.tagName === "SELECT" ? "change" : "blur";
    input.addEventListener(eventName, () => validateField(config));

    if (input.id === "mensaje") {
      input.addEventListener("input", () => {
        updateCounter();
        if (input.classList.contains("is-invalid")) {
          validateField(config);
        }
      });
    } else if (input.type !== "checkbox" && input.tagName !== "SELECT") {
      input.addEventListener("input", () => {
        if (input.classList.contains("is-invalid")) {
          validateField(config);
        }
      });
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let firstInvalid = null;
    let allValid = true;

    fieldConfigs.forEach((config) => {
      const ok = validateField(config);
      if (!ok) {
        allValid = false;
        if (!firstInvalid) {
          firstInvalid = document.getElementById(config.id);
        }
      }
    });

    if (!allValid) {
      if (feedback) {
        feedback.hidden = false;
        feedback.className = "alert-box alert-box--error";
        feedback.innerHTML = "<strong>Revisa el formulario:</strong> corrige los campos señalados antes de enviar.";
      }
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim();

    if (feedback) {
      feedback.hidden = false;
      feedback.className = "alert-box alert-box--success";
      feedback.innerHTML = "";

      const strong = document.createElement("strong");
      strong.textContent = "Solicitud validada y registrada: ";
      const text1 = document.createTextNode(`gracias, ${nombre}. Hemos generado tu ticket de atención para `);
      const code = document.createElement("code");
      code.textContent = correo;
      const text2 = document.createTextNode(".");

      feedback.append(strong, text1, code, text2);
    }

    form.reset();
    updateCounter();
    fieldConfigs.forEach((config) => {
      const input = document.getElementById(config.id);
      const errorEl = document.getElementById(config.errorId);
      if (input) {
        input.classList.remove("is-invalid", "is-valid");
        input.removeAttribute("aria-invalid");
      }
      if (errorEl) errorEl.textContent = "";
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      window.setTimeout(() => {
        updateCounter();
        if (feedback) feedback.hidden = true;
        fieldConfigs.forEach((config) => {
          const input = document.getElementById(config.id);
          const errorEl = document.getElementById(config.errorId);
          if (input) {
            input.classList.remove("is-invalid", "is-valid");
            input.removeAttribute("aria-invalid");
          }
          if (errorEl) errorEl.textContent = "";
        });
      }, 0);
    });
  }

  updateCounter();
});
