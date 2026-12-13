(() => {
  const mount = document.getElementById("cofrade-music-player");
  if (!mount) return;

  mount.innerHTML = `
    <div class="cofrade-player" role="group" aria-label="Música del juego">
      <audio id="cofrade-audio" loop preload="none">
        <source src="assets/marcha-original.wav" type="audio/wav">
      </audio>
      <button type="button" class="cofrade-btn" id="cofrade-play" aria-pressed="false">
        <span aria-hidden="true">▶</span> <span>Escuchar música</span>
      </button>
      <button type="button" class="cofrade-btn cofrade-btn-secondary" id="cofrade-mute" aria-pressed="false" disabled>
        <span aria-hidden="true">🔊</span> <span>Silenciar</span>
      </button>
      <span class="cofrade-status" id="cofrade-status" aria-live="polite">Música desactivada</span>
    </div>`;

  const audio = mount.querySelector("#cofrade-audio");
  const play = mount.querySelector("#cofrade-play");
  const mute = mount.querySelector("#cofrade-mute");
  const status = mount.querySelector("#cofrade-status");

  play.addEventListener("click", async () => {
    if (audio.paused) {
      try {
        await audio.play();
        play.innerHTML = '<span aria-hidden="true">Ⅱ</span> <span>Pausar música</span>';
        play.setAttribute("aria-pressed", "true");
        mute.disabled = false;
        status.textContent = audio.muted ? "Música silenciada" : "Música activada";
      } catch (err) {
        status.textContent = "No se pudo iniciar el audio. Vuelve a intentarlo.";
      }
    } else {
      audio.pause();
      play.innerHTML = '<span aria-hidden="true">▶</span> <span>Reanudar música</span>';
      play.setAttribute("aria-pressed", "false");
      status.textContent = "Música en pausa";
    }
  });

  mute.addEventListener("click", () => {
    audio.muted = !audio.muted;
    mute.innerHTML = audio.muted
      ? '<span aria-hidden="true">🔇</span> <span>Activar sonido</span>'
      : '<span aria-hidden="true">🔊</span> <span>Silenciar</span>';
    mute.setAttribute("aria-pressed", String(audio.muted));
    status.textContent = audio.muted ? "Música silenciada" : "Música activada";
  });
})();