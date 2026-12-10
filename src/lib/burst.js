const DEFAULT_EMOJIS = ["🎉", "✨", "❄️", "🎄", "🎁", "💥", "🔔"];

/** Throws a ring of emoji particles from a point on screen. */
export const burst = (x, y, { emojis = DEFAULT_EMOJIS, count = 10, spread = 60 } = {}) => {
  for (let i = 0; i < count; i++) {
    const particle = document.createElement("span");
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const distance = spread + Math.random() * spread;
    particle.className = "burst-particle";
    particle.setAttribute("aria-hidden", "true");
    particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    particle.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
    particle.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
    document.body.appendChild(particle);
    particle.addEventListener("animationend", () => particle.remove());
  }
};
