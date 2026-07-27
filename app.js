(() => {
  "use strict";

  const config = window.SITE_CONFIG || {};
  const vehicles = Array.isArray(window.VEHICLES) ? window.VEHICLES : [];

  const state = {
    search: "",
    brand: "",
    maxPrice: null,
    sort: "featured",
    activeVehicle: null,
  };

  const elements = {
    header: document.querySelector(".site-header"),
    navToggle: document.getElementById("navToggle"),
    mainNav: document.getElementById("mainNav"),
    demoBanner: document.getElementById("demoBanner"),
    closeDemoBanner: document.getElementById("closeDemoBanner"),
    searchInput: document.getElementById("searchInput"),
    brandFilter: document.getElementById("brandFilter"),
    priceFilter: document.getElementById("priceFilter"),
    sortFilter: document.getElementById("sortFilter"),
    clearFilters: document.getElementById("clearFilters"),
    vehicleGrid: document.getElementById("vehicleGrid"),
    vehicleCount: document.getElementById("vehicleCount"),
    vehicleCountLabel: document.getElementById("vehicleCountLabel"),
    emptyState: document.getElementById("emptyState"),
    vehicleModal: document.getElementById("vehicleModal"),
    vehicleModalContent: document.getElementById("vehicleModalContent"),
    closeVehicleModal: document.getElementById("closeVehicleModal"),
    currentYear: document.getElementById("currentYear"),
    financeForm: document.getElementById("financeForm"),
    vehiclePrice: document.getElementById("vehiclePrice"),
    downPayment: document.getElementById("downPayment"),
    termMonths: document.getElementById("termMonths"),
    monthlyRate: document.getElementById("monthlyRate"),
    monthlyPayment: document.getElementById("monthlyPayment"),
    financedAmount: document.getElementById("financedAmount"),
    talkAboutSimulation: document.getElementById("talkAboutSimulation"),
    faqAccordion: document.getElementById("faqAccordion"),
    leadForm: document.getElementById("leadForm"),
    leadName: document.getElementById("leadName"),
    leadPhone: document.getElementById("leadPhone"),
    leadSubject: document.getElementById("leadSubject"),
    leadMessage: document.getElementById("leadMessage"),
    leadSubmitLabel: document.getElementById("leadSubmitLabel"),
    toast: document.getElementById("toast"),
  };

  const hasWhatsApp = /^\d{10,15}$/.test(String(config.whatsappNumber || ""));
  const instagramUrl = config.instagramUrl || "https://www.instagram.com/ms.baixada013/";
  let toastTimer = null;

  function formatMoney(value) {
    const number = Number(value) || 0;
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 2,
    }).format(number);
  }

  function formatMoneyWithoutCents(value) {
    const number = Number(value) || 0;
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0,
    }).format(number);
  }

  function formatMileage(value) {
    return `${new Intl.NumberFormat("pt-BR").format(Number(value) || 0)} km`;
  }

  function normalizeText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function showToast(message) {
    if (!elements.toast) return;
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      elements.toast.classList.remove("is-visible");
    }, 4200);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }

      const temporary = document.createElement("textarea");
      temporary.value = text;
      temporary.setAttribute("readonly", "");
      temporary.style.position = "fixed";
      temporary.style.opacity = "0";
      document.body.appendChild(temporary);
      temporary.select();
      const copied = document.execCommand("copy");
      temporary.remove();
      return copied;
    } catch (error) {
      console.warn("Não foi possível copiar a mensagem:", error);
      return false;
    }
  }

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  function openContact(message) {
    if (hasWhatsApp) {
      window.open(buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");
      return;
    }

    window.open(instagramUrl, "_blank", "noopener,noreferrer");
    copyText(message).then((copied) => {
      showToast(
        copied
          ? "Mensagem copiada. Cole no Direct do Instagram."
          : "Instagram aberto. Envie a mensagem pelo Direct.",
      );
    });
  }

  function configureContent() {
    document.querySelectorAll("[data-business-name]").forEach((node) => {
      node.textContent = config.businessName || "MS Baixada 013";
    });

    document.querySelectorAll("[data-location]").forEach((node) => {
      node.textContent = config.locationLabel || "Baixada Santista - SP";
    });

    document.querySelectorAll("[data-site-description]").forEach((node) => {
      node.textContent =
        config.description ||
        "Catálogo de veículos com atendimento direto para a Baixada Santista e região.";
    });

    document.querySelectorAll("[data-business-hours]").forEach((node) => {
      node.textContent = config.businessHours || "Atendimento mediante contato";
    });

    document.querySelectorAll("[data-instagram-link]").forEach((node) => {
      node.href = instagramUrl;
    });

    const contactLabel = hasWhatsApp ? "Falar no WhatsApp" : "Falar no Instagram";
    document.querySelectorAll("[data-contact-label]").forEach((node) => {
      node.textContent = contactLabel;
    });

    if (elements.leadSubmitLabel) {
      elements.leadSubmitLabel.textContent = hasWhatsApp
        ? "Enviar pelo WhatsApp"
        : "Preparar mensagem no Instagram";
    }

    if (elements.monthlyRate && Number.isFinite(Number(config.simulatorMonthlyRate))) {
      elements.monthlyRate.value = Number(config.simulatorMonthlyRate).toFixed(2);
    }

    if (elements.demoBanner) {
      elements.demoBanner.hidden = !config.demoMode;
    }

    const services = config.services || {};
    document.querySelectorAll("[data-service]").forEach((node) => {
      const service = node.dataset.service;
      if (services[service] === false) node.remove();
    });

    document.querySelectorAll("[data-service-option]").forEach((node) => {
      const service = node.dataset.serviceOption;
      if (services[service] === false) node.remove();
    });

    if (elements.currentYear) {
      elements.currentYear.textContent = String(new Date().getFullYear());
    }

    document.title = `${config.businessName || "MS Baixada 013"} | Veículos na Baixada`;
    const description = document.querySelector('meta[name="description"]');
    if (description && config.description) description.content = config.description;

    if (config.siteUrl) {
      const canonical = document.createElement("link");
      canonical.rel = "canonical";
      canonical.href = config.siteUrl;
      document.head.appendChild(canonical);

      let ogUrl = document.querySelector('meta[property="og:url"]');
      if (!ogUrl) {
        ogUrl = document.createElement("meta");
        ogUrl.setAttribute("property", "og:url");
        document.head.appendChild(ogUrl);
      }
      ogUrl.content = config.siteUrl;
    }

    injectStructuredData();
  }

  function injectStructuredData() {
    const schema = {
      "@context": "https://schema.org",
      "@type": "AutomotiveBusiness",
      name: config.businessName || "MS Baixada 013",
      description:
        config.description ||
        "Catálogo de veículos com atendimento direto para a Baixada Santista e região.",
      areaServed: config.locationLabel || "Baixada Santista - SP",
      sameAs: [instagramUrl],
    };

    if (config.siteUrl) schema.url = config.siteUrl;
    if (hasWhatsApp) schema.telephone = `+${config.whatsappNumber}`;
    if (config.email) schema.email = config.email;
    if (config.address) {
      schema.address = {
        "@type": "PostalAddress",
        streetAddress: config.address,
        addressRegion: "SP",
        addressCountry: "BR",
      };
    }

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }

  function populateBrands() {
    if (!elements.brandFilter) return;
    const brands = [...new Set(vehicles.map((vehicle) => vehicle.brand).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, "pt-BR"),
    );

    const fragment = document.createDocumentFragment();
    brands.forEach((brand) => {
      const option = document.createElement("option");
      option.value = brand;
      option.textContent = brand;
      fragment.appendChild(option);
    });
    elements.brandFilter.appendChild(fragment);
  }

  function getFilteredVehicles() {
    const query = normalizeText(state.search);

    const filtered = vehicles.filter((vehicle) => {
      const searchable = normalizeText(
        `${vehicle.brand} ${vehicle.model} ${vehicle.version} ${vehicle.year} ${vehicle.modelYear}`,
      );
      const matchesSearch = !query || searchable.includes(query);
      const matchesBrand = !state.brand || vehicle.brand === state.brand;
      const matchesPrice = !state.maxPrice || Number(vehicle.price) <= state.maxPrice;
      return matchesSearch && matchesBrand && matchesPrice;
    });

    return filtered.sort((a, b) => {
      switch (state.sort) {
        case "price-asc":
          return Number(a.price) - Number(b.price);
        case "price-desc":
          return Number(b.price) - Number(a.price);
        case "year-desc":
          return Number(b.modelYear || b.year) - Number(a.modelYear || a.year);
        case "mileage-asc":
          return Number(a.mileage) - Number(b.mileage);
        case "featured":
        default:
          return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      }
    });
  }

  function buildVehicleCard(vehicle) {
    const yearLabel =
      vehicle.modelYear && vehicle.modelYear !== vehicle.year
        ? `${vehicle.year}/${vehicle.modelYear}`
        : String(vehicle.year);

    return `
      <article class="vehicle-card">
        <div class="vehicle-card__media">
          <img
            src="${escapeHtml(vehicle.image)}"
            alt="${escapeHtml(`${vehicle.brand} ${vehicle.model} ${vehicle.version}`)}"
            width="1200"
            height="700"
            loading="lazy"
          />
          <div class="vehicle-card__badges">
            ${vehicle.featured ? '<span class="badge badge--accent">Destaque</span>' : ""}
            ${config.demoMode ? '<span class="badge">Exemplo</span>' : ""}
          </div>
        </div>
        <div class="vehicle-card__body">
          <span class="vehicle-card__brand">${escapeHtml(vehicle.brand)}</span>
          <h3>${escapeHtml(vehicle.model)}</h3>
          <p class="vehicle-card__version">${escapeHtml(vehicle.version)}</p>

          <div class="vehicle-card__specs" aria-label="Especificações principais">
            <div title="Quilometragem">
              <svg aria-hidden="true"><use href="#icon-speedometer"></use></svg>
              <strong>${escapeHtml(formatMileage(vehicle.mileage))}</strong>
            </div>
            <div title="Câmbio">
              <svg aria-hidden="true"><use href="#icon-gear"></use></svg>
              <strong>${escapeHtml(vehicle.transmission)}</strong>
            </div>
            <div title="Combustível">
              <svg aria-hidden="true"><use href="#icon-fuel"></use></svg>
              <strong>${escapeHtml(vehicle.fuel)}</strong>
            </div>
          </div>

          <div class="vehicle-card__price-row">
            <div class="vehicle-card__price">
              <span>Valor anunciado</span>
              <strong>${escapeHtml(formatMoneyWithoutCents(vehicle.price))}</strong>
            </div>
            <div class="vehicle-card__year">
              Ano/modelo<br /><strong>${escapeHtml(yearLabel)}</strong>
            </div>
          </div>

          <div class="vehicle-card__actions">
            <button class="button button--outline" type="button" data-details="${escapeHtml(vehicle.id)}">
              Ver detalhes
            </button>
            <button class="button button--primary" type="button" data-interest="${escapeHtml(vehicle.id)}">
              Tenho interesse
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderVehicles() {
    if (!elements.vehicleGrid) return;
    const filtered = getFilteredVehicles();
    elements.vehicleGrid.innerHTML = filtered.map(buildVehicleCard).join("");

    if (elements.vehicleCount) elements.vehicleCount.textContent = String(filtered.length);
    if (elements.vehicleCountLabel) {
      elements.vehicleCountLabel.textContent =
        filtered.length === 1 ? "veículo encontrado" : "veículos encontrados";
    }
    if (elements.emptyState) elements.emptyState.hidden = filtered.length !== 0;
  }

  function resetFilters() {
    state.search = "";
    state.brand = "";
    state.maxPrice = null;
    state.sort = "featured";

    if (elements.searchInput) elements.searchInput.value = "";
    if (elements.brandFilter) elements.brandFilter.value = "";
    if (elements.priceFilter) elements.priceFilter.value = "";
    if (elements.sortFilter) elements.sortFilter.value = "featured";
    renderVehicles();
  }

  function getVehicleById(id) {
    return vehicles.find((vehicle) => vehicle.id === id) || null;
  }

  function vehicleMessage(vehicle) {
    return [
      `Olá! Vi o ${vehicle.brand} ${vehicle.model} ${vehicle.version} no site da ${config.businessName || "MS Baixada 013"}.`,
      `Ano/modelo: ${vehicle.year}/${vehicle.modelYear || vehicle.year}.`,
      `Valor exibido: ${formatMoneyWithoutCents(vehicle.price)}.`,
      "Gostaria de confirmar a disponibilidade e receber mais informações.",
    ].join("\n");
  }

  function openVehicleModal(vehicle) {
    if (!vehicle || !elements.vehicleModal || !elements.vehicleModalContent) return;
    state.activeVehicle = vehicle;

    const yearLabel =
      vehicle.modelYear && vehicle.modelYear !== vehicle.year
        ? `${vehicle.year}/${vehicle.modelYear}`
        : String(vehicle.year);

    elements.vehicleModalContent.innerHTML = `
      <div class="vehicle-modal__grid">
        <div class="vehicle-modal__media">
          <img
            src="${escapeHtml(vehicle.image)}"
            alt="${escapeHtml(`${vehicle.brand} ${vehicle.model} ${vehicle.version}`)}"
            width="1200"
            height="700"
          />
        </div>
        <div class="vehicle-modal__details">
          <span class="vehicle-card__brand">${escapeHtml(vehicle.brand)}</span>
          <h2 id="modalVehicleTitle">${escapeHtml(vehicle.model)}</h2>
          <p class="vehicle-modal__version">${escapeHtml(vehicle.version)}</p>

          <div class="vehicle-modal__price">
            <span>Valor anunciado</span>
            <strong>${escapeHtml(formatMoneyWithoutCents(vehicle.price))}</strong>
          </div>

          <div class="vehicle-modal__spec-grid">
            <div><span>Ano/modelo</span><strong>${escapeHtml(yearLabel)}</strong></div>
            <div><span>Quilometragem</span><strong>${escapeHtml(formatMileage(vehicle.mileage))}</strong></div>
            <div><span>Câmbio</span><strong>${escapeHtml(vehicle.transmission)}</strong></div>
            <div><span>Combustível</span><strong>${escapeHtml(vehicle.fuel)}</strong></div>
            <div><span>Cor</span><strong>${escapeHtml(vehicle.color)}</strong></div>
            <div><span>Status</span><strong>${escapeHtml(vehicle.status)}</strong></div>
          </div>

          <div class="vehicle-modal__tags">
            ${(vehicle.tags || []).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
          </div>

          <p class="vehicle-modal__description">${escapeHtml(vehicle.description)}</p>

          <div class="vehicle-modal__actions">
            <button class="button button--primary button--full" type="button" data-modal-contact>
              ${hasWhatsApp ? "Consultar pelo WhatsApp" : "Consultar pelo Instagram"}
              <svg aria-hidden="true"><use href="#icon-arrow-right"></use></svg>
            </button>
            <button class="button button--outline button--full" type="button" data-use-in-simulator>
              Simular este valor
            </button>
          </div>
        </div>
      </div>
    `;

    if (typeof elements.vehicleModal.showModal === "function") {
      elements.vehicleModal.showModal();
    } else {
      elements.vehicleModal.setAttribute("open", "");
    }
    document.body.classList.add("modal-open");
  }

  function closeVehicleModal() {
    if (!elements.vehicleModal) return;
    if (typeof elements.vehicleModal.close === "function" && elements.vehicleModal.open) {
      elements.vehicleModal.close();
    } else {
      elements.vehicleModal.removeAttribute("open");
    }
    document.body.classList.remove("modal-open");
  }

  function parseCurrencyInput(value) {
    const digits = String(value || "").replace(/\D/g, "");
    return Number(digits) || 0;
  }

  function formatCurrencyInput(input) {
    if (!input) return;
    const value = parseCurrencyInput(input.value);
    input.value = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(value);
  }

  function calculateFinancing() {
    if (
      !elements.vehiclePrice ||
      !elements.downPayment ||
      !elements.termMonths ||
      !elements.monthlyRate ||
      !elements.monthlyPayment ||
      !elements.financedAmount
    ) {
      return;
    }

    const price = parseCurrencyInput(elements.vehiclePrice.value);
    const entry = parseCurrencyInput(elements.downPayment.value);
    const principal = Math.max(price - entry, 0);
    const months = Math.max(Number(elements.termMonths.value) || 1, 1);
    const rate = Math.max(Number(elements.monthlyRate.value) || 0, 0) / 100;

    let payment = principal / months;
    if (rate > 0 && principal > 0) {
      const factor = Math.pow(1 + rate, months);
      payment = (principal * rate * factor) / (factor - 1);
    }

    elements.monthlyPayment.textContent = formatMoney(payment);
    elements.financedAmount.textContent = `Valor financiado: ${formatMoney(principal)}`;
  }

  function buildSimulationMessage() {
    const price = parseCurrencyInput(elements.vehiclePrice?.value);
    const entry = parseCurrencyInput(elements.downPayment?.value);
    const months = Number(elements.termMonths?.value) || 0;
    const rate = Number(elements.monthlyRate?.value) || 0;
    const payment = elements.monthlyPayment?.textContent || "";

    return [
      `Olá! Fiz uma simulação no site da ${config.businessName || "MS Baixada 013"}.`,
      `Valor do veículo: ${formatMoney(price)}.`,
      `Entrada: ${formatMoney(entry)}.`,
      `Prazo: ${months} meses.`,
      `Taxa usada na estimativa: ${rate.toFixed(2).replace(".", ",")}% a.m.`,
      `Parcela estimada exibida: ${payment}.`,
      "Gostaria de conversar sobre as condições reais.",
    ].join("\n");
  }

  function configureEvents() {
    window.addEventListener("scroll", () => {
      elements.header?.classList.toggle("is-scrolled", window.scrollY > 8);
    });

    elements.navToggle?.addEventListener("click", () => {
      const isOpen = elements.navToggle.getAttribute("aria-expanded") === "true";
      elements.navToggle.setAttribute("aria-expanded", String(!isOpen));
      elements.mainNav?.classList.toggle("is-open", !isOpen);
      elements.navToggle.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
    });

    elements.mainNav?.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        elements.navToggle?.setAttribute("aria-expanded", "false");
        elements.mainNav?.classList.remove("is-open");
      });
    });

    document.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      if (
        elements.mainNav?.classList.contains("is-open") &&
        !target.closest("#mainNav") &&
        !target.closest("#navToggle")
      ) {
        elements.navToggle?.setAttribute("aria-expanded", "false");
        elements.mainNav.classList.remove("is-open");
      }

      const detailsButton = target.closest("[data-details]");
      if (detailsButton) {
        const vehicle = getVehicleById(detailsButton.dataset.details);
        if (vehicle) openVehicleModal(vehicle);
      }

      const interestButton = target.closest("[data-interest]");
      if (interestButton) {
        const vehicle = getVehicleById(interestButton.dataset.interest);
        if (vehicle) openContact(vehicleMessage(vehicle));
      }

      const generalContact = target.closest("[data-general-contact]");
      if (generalContact) {
        openContact(
          `Olá! Acessei o site da ${config.businessName || "MS Baixada 013"} e gostaria de consultar os veículos disponíveis.`,
        );
      }

      if (target.closest("[data-modal-contact]") && state.activeVehicle) {
        openContact(vehicleMessage(state.activeVehicle));
      }

      if (target.closest("[data-use-in-simulator]") && state.activeVehicle) {
        if (elements.vehiclePrice) {
          elements.vehiclePrice.value = new Intl.NumberFormat("pt-BR", {
            maximumFractionDigits: 0,
          }).format(state.activeVehicle.price);
        }
        if (elements.downPayment) {
          const suggestedEntry = Math.round(Number(state.activeVehicle.price) * 0.25 / 100) * 100;
          elements.downPayment.value = new Intl.NumberFormat("pt-BR", {
            maximumFractionDigits: 0,
          }).format(suggestedEntry);
        }
        calculateFinancing();
        closeVehicleModal();
        document.getElementById("simulador")?.scrollIntoView({ behavior: "smooth" });
      }
    });

    elements.searchInput?.addEventListener("input", (event) => {
      state.search = event.target.value;
      renderVehicles();
    });

    elements.brandFilter?.addEventListener("change", (event) => {
      state.brand = event.target.value;
      renderVehicles();
    });

    elements.priceFilter?.addEventListener("change", (event) => {
      state.maxPrice = event.target.value ? Number(event.target.value) : null;
      renderVehicles();
    });

    elements.sortFilter?.addEventListener("change", (event) => {
      state.sort = event.target.value;
      renderVehicles();
    });

    elements.clearFilters?.addEventListener("click", resetFilters);

    elements.closeDemoBanner?.addEventListener("click", () => {
      if (elements.demoBanner) elements.demoBanner.hidden = true;
    });

    elements.closeVehicleModal?.addEventListener("click", closeVehicleModal);

    elements.vehicleModal?.addEventListener("click", (event) => {
      if (event.target === elements.vehicleModal) closeVehicleModal();
    });

    elements.vehicleModal?.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
    });

    [elements.vehiclePrice, elements.downPayment].forEach((input) => {
      input?.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "");
        calculateFinancing();
      });
      input?.addEventListener("blur", () => {
        formatCurrencyInput(input);
        calculateFinancing();
      });
    });

    elements.termMonths?.addEventListener("change", calculateFinancing);
    elements.monthlyRate?.addEventListener("input", calculateFinancing);
    elements.financeForm?.addEventListener("submit", (event) => event.preventDefault());
    elements.talkAboutSimulation?.addEventListener("click", () => {
      openContact(buildSimulationMessage());
    });

    elements.faqAccordion?.addEventListener("click", (event) => {
      const trigger = event.target.closest(".accordion__trigger");
      if (!trigger) return;
      const panel = trigger.nextElementSibling;
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });

    elements.leadPhone?.addEventListener("input", (event) => {
      let digits = event.target.value.replace(/\D/g, "").slice(0, 11);
      if (digits.length > 10) {
        digits = digits.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3");
      } else if (digits.length > 6) {
        digits = digits.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3");
      } else if (digits.length > 2) {
        digits = digits.replace(/(\d{2})(\d+)/, "($1) $2");
      } else if (digits.length > 0) {
        digits = digits.replace(/(\d{0,2})/, "($1");
      }
      event.target.value = digits;
    });

    elements.leadForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!elements.leadForm.checkValidity()) {
        elements.leadForm.reportValidity();
        return;
      }

      const name = elements.leadName?.value.trim() || "";
      const phone = elements.leadPhone?.value.trim() || "Não informado";
      const subject = elements.leadSubject?.value || "Contato pelo site";
      const message = elements.leadMessage?.value.trim() || "Sem observações adicionais.";

      const composed = [
        `Olá! Meu nome é ${name}.`,
        `Assunto: ${subject}.`,
        `Telefone informado: ${phone}.`,
        `Mensagem: ${message}`,
      ].join("\n");

      openContact(composed);
    });
  }

  configureContent();
  populateBrands();
  renderVehicles();
  calculateFinancing();
  configureEvents();
})();
