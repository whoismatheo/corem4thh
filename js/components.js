const pad = (index) => String(index + 1).padStart(2, "0");

export const serviceItem = (service, index) => `
<li class="service reveal">
  <h3><span class="n">${pad(index)}</span><span data-i18n="services.items.${service.id}.name"></span></h3>
  <p data-i18n="services.items.${service.id}.text"></p>
</li>`;

export const stepItem = (step, index) => `
<li class="step reveal"><span>${pad(index)}</span><b data-i18n="process.steps.${step.id}"></b></li>`;
