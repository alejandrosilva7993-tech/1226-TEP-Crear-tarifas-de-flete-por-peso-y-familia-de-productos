/**
 * Prototipo TEP — Crear tarifa de flete (manual)
 * HU: Tipo de tarifa (Normal | Por peso) + Familias (dropdown multi).
 */

(function () {
  "use strict";

  const PRODUCT_FAMILIES = [
    { id: "FAM-01", name: "Abarrotes", status: "Activo" },
    { id: "FAM-02", name: "Bebidas", status: "Activo" },
    { id: "FAM-03", name: "Congelados", status: "Activo" },
    { id: "FAM-04", name: "Lácteos", status: "Activo" },
    { id: "FAM-05", name: "Perecederos", status: "Activo" },
    { id: "FAM-06", name: "Cuidado personal", status: "Activo" },
    { id: "FAM-07", name: "Limpieza", status: "Activo" },
    { id: "FAM-08", name: "Electrónica", status: "Inactivo" },
    { id: "FAM-09", name: "Farmacia", status: "Activo" },
    { id: "FAM-10", name: "Mascotas", status: "Inactivo" },
  ];

  const ACTIVE_FAMILIES = PRODUCT_FAMILIES.filter((f) => f.status === "Activo");

  const els = {
    form: document.getElementById("tarifa-form"),
    tipo: document.getElementById("tipo-tarifa"),
    familiesWrap: document.getElementById("families-field"),
    familiesDropdown: document.getElementById("families-dropdown"),
    familiesTrigger: document.getElementById("families-trigger"),
    familiesPanel: document.getElementById("families-panel"),
    familiesList: document.getElementById("families-list"),
    familiesValue: document.getElementById("families-value"),
    costo: document.getElementById("costo"),
    btnCrear: document.getElementById("btn-crear"),
    btnCancelar: document.getElementById("btn-cancelar"),
  };

  let selectedFamilies = new Set();

  function normalizeFamilies(list) {
    return [...list]
      .map((s) => String(s).trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, "es"));
  }

  function setFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const err = document.getElementById(`${fieldId}-error`);
    if (field) field.classList.toggle("tf-field--error", Boolean(message));
    if (err) err.textContent = message || "";
  }

  /* ---------- Dropdown Familias ---------- */

  function updateFamiliesLabel() {
    const names = normalizeFamilies([...selectedFamilies]);
    if (!names.length) {
      els.familiesValue.textContent = "Seleccionar";
      els.familiesValue.classList.add("is-placeholder");
      return;
    }
    els.familiesValue.textContent =
      names.length <= 2 ? names.join(", ") : `${names.length} familias seleccionadas`;
    els.familiesValue.classList.remove("is-placeholder");
  }

  function allFamiliesSelected() {
    return ACTIVE_FAMILIES.length > 0 && ACTIVE_FAMILIES.every((f) => selectedFamilies.has(f.name));
  }

  function renderFamiliesList() {
    const selectAllChecked = allFamiliesSelected();
    const selectAllRow = `
      <label class="tf-dropdown__option tf-dropdown__option--all" role="option" aria-selected="${selectAllChecked}">
        <input type="checkbox" id="select-all-families" ${selectAllChecked ? "checked" : ""}>
        <span>Seleccionar todas</span>
      </label>`;

    const familyRows = ACTIVE_FAMILIES.map(
      (f) => `
      <label class="tf-dropdown__option" role="option" aria-selected="${selectedFamilies.has(f.name)}">
        <input type="checkbox" value="${f.name}" data-family="1" ${selectedFamilies.has(f.name) ? "checked" : ""}>
        <span>${f.name}</span>
      </label>`
    ).join("");

    els.familiesList.innerHTML = selectAllRow + familyRows;

    const selectAllInput = document.getElementById("select-all-families");
    selectAllInput.addEventListener("change", () => {
      if (selectAllInput.checked) {
        ACTIVE_FAMILIES.forEach((f) => selectedFamilies.add(f.name));
      } else {
        selectedFamilies.clear();
      }
      renderFamiliesList();
      updateCreateEnabled();
      setFieldError("families-field", "");
    });

    els.familiesList.querySelectorAll('input[data-family="1"]').forEach((input) => {
      input.addEventListener("change", () => {
        if (input.checked) selectedFamilies.add(input.value);
        else selectedFamilies.delete(input.value);
        input.closest(".tf-dropdown__option").setAttribute("aria-selected", String(input.checked));
        const allInput = document.getElementById("select-all-families");
        if (allInput) {
          allInput.checked = allFamiliesSelected();
          allInput.closest(".tf-dropdown__option").setAttribute("aria-selected", String(allInput.checked));
        }
        updateFamiliesLabel();
        updateCreateEnabled();
        setFieldError("families-field", "");
      });
    });

    updateFamiliesLabel();
  }

  function openFamiliesDropdown() {
    els.familiesPanel.hidden = false;
    els.familiesDropdown.classList.add("is-open");
    els.familiesTrigger.setAttribute("aria-expanded", "true");
  }

  function closeFamiliesDropdown() {
    els.familiesPanel.hidden = true;
    els.familiesDropdown.classList.remove("is-open");
    els.familiesTrigger.setAttribute("aria-expanded", "false");
  }

  function toggleFamiliesDropdown() {
    if (els.familiesPanel.hidden) openFamiliesDropdown();
    else closeFamiliesDropdown();
  }

  els.familiesTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleFamiliesDropdown();
  });

  els.familiesPanel.addEventListener("click", (e) => e.stopPropagation());

  document.addEventListener("click", () => closeFamiliesDropdown());

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeFamiliesDropdown();
  });

  function applyTipoTarifa() {
    const isPorPeso = els.tipo.value === "Por peso";
    els.familiesWrap.hidden = !isPorPeso;
    closeFamiliesDropdown();

    if (!isPorPeso) {
      selectedFamilies.clear();
      renderFamiliesList();
      setFieldError("families-field", "");
    }

    updateCreateEnabled();
  }

  els.tipo.addEventListener("change", applyTipoTarifa);

  function readFormCandidate() {
    return {
      id: document.getElementById("identificador").value.trim(),
      tipo: els.tipo.value,
      familias: els.tipo.value === "Por peso" ? [...selectedFamilies] : [],
      paisOrigen: document.getElementById("pais-origen").value,
      cpOrigen: document.getElementById("cp-origen").value.trim(),
      paisDestino: document.getElementById("pais-destino").value,
      cpDestino: document.getElementById("cp-destino").value.trim(),
      linea: document.getElementById("linea").value,
      unidad: document.getElementById("tipo-unidad").value,
      costo: els.costo.value.trim(),
    };
  }

  function requiredFieldsFilled() {
    const c = readFormCandidate();
    const baseOk =
      c.id &&
      c.paisOrigen &&
      c.cpOrigen &&
      c.paisDestino &&
      c.cpDestino &&
      c.linea &&
      c.unidad &&
      document.getElementById("tipo-cobro").value &&
      c.costo !== "" &&
      c.tipo;

    if (!baseOk) return false;
    if (c.tipo === "Por peso" && selectedFamilies.size === 0) return false;
    return true;
  }

  function updateCreateEnabled() {
    els.btnCrear.disabled = !requiredFieldsFilled();
  }

  [
    "identificador",
    "pais-origen",
    "cp-origen",
    "pais-destino",
    "cp-destino",
    "linea",
    "tipo-unidad",
    "tipo-cobro",
    "costo",
    "tipo-tarifa",
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", updateCreateEnabled);
    if (el) el.addEventListener("change", updateCreateEnabled);
  });

  /* Prototipo: Crear / Cancelar no despliegan mensajes ni cambian el estado visible. */
  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
  });

  els.btnCancelar.addEventListener("click", (e) => {
    e.preventDefault();
  });

  /* Datepickers: botón con ícono PrimeNG (pi-calendar) */
  document.querySelectorAll(".tf-datepicker__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.dateFor);
      if (!input) return;
      if (typeof input.showPicker === "function") {
        input.showPicker();
      } else {
        input.focus();
        input.click();
      }
    });
  });

  function init() {
    renderFamiliesList();
    applyTipoTarifa();
    updateCreateEnabled();
  }

  init();
})();
