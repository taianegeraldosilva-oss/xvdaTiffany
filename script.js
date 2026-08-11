// =============================
// CONFIGURAÇÕES DO CONVITE
// =============================

const WHATSAPP_URL =
  "https://wa.me/5551994318855?text=Ol%C3%A1%2C%20confirmo%20minha%20presen%C3%A7a!%0D%0ANome%3A%20";

// Quando você tiver o endereço/link do mapa, cole aqui.
// Exemplo: "https://maps.google.com/?q=..."
const LOCATION_URL = "https://maps.app.goo.gl/HYg5M4k6DZVctDbe7";

// =============================
// ABERTURA DO CONVITE
// =============================

window.addEventListener("load", () => {
  const opening = document.getElementById("opening");
  const site = document.getElementById("site");

  // O convite permanece fechado por 1,5s.
  // Depois, a metade esquerda abre para a esquerda e a direita para a direita,
  // avançando em perspectiva e revelando o convite digital por trás.
  setTimeout(() => {
    opening.classList.add("is-opening");
    site.classList.add("is-visible");
    site.setAttribute("aria-hidden", "false");
  }, 1500);

  // Retira a camada de abertura depois que a animação termina.
  setTimeout(() => {
    opening.classList.add("is-hidden");
  }, 2800);

  document.getElementById("confirmar").href = WHATSAPP_URL;

  document.getElementById("localizacao").href = LOCATION_URL;

});
