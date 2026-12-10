const DEFAULT_EMOJIS = ["🎉", "✨", "❄️", "🎄", "🎁", "💥", "🔔"];

/**
 * Throws a ring of particles from a point on screen: emojis, or plain snow chunks with `snow: true`.
 */
export const burst = (x, y, { emojis = DEFAULT_EMOJIS, count = 10, spread = 60, snow = false } = {}) => {
  for (let i = 0; i < count; i++) {
    const particle = document.createElement("span");
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const distance = spread + Math.random() * spread;
    particle.className = snow ? "burst-particle burst-snow" : "burst-particle";
    particle.setAttribute("aria-hidden", "true");
    if (snow) {
      const size = 4 + Math.random() * 8;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
    } else {
      particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    }
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    particle.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
    particle.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
    document.body.appendChild(particle);
    particle.addEventListener("animationend", () => particle.remove());
  }
};
