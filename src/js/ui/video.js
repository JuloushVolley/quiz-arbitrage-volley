// Lecteur vidéo minimal (Lecture/Pause, Stop) pour les vidéos du Casebook.
// La vidéo n'est chargée qu'au premier clic ; si le serveur FIVB ne répond pas en https, un lien de secours s'affiche.
import { esc } from "./dom.js";
import { secureUrl } from "../core/videos.js";

/** HTML des lecteurs pour une liste de liens vidéo. */
export function playersHtml(urls) {
  if (!urls.length) return "";
  return `<div class="vids">${urls.map((url, i) => `
    <div class="vid" data-src="${esc(secureUrl(url))}" data-orig="${esc(url)}">
      <div class="vid-screen" hidden></div>
      <div class="row vid-ctl">
        <button class="chip" type="button" data-v="play" aria-label="Lire la vidéo ${i + 1}">Lecture</button>
        <button class="chip" type="button" data-v="stop" disabled>Stop</button>
        <span class="hint">Vidéo du Casebook${urls.length > 1 ? ` ${i + 1}/${urls.length}` : ""} · FIVB</span>
      </div>
    </div>`).join("")}</div>`;
}

function fallback(box) {
  if (box.dataset.failed) return;
  box.dataset.failed = "1";
  box.querySelector("video")?.remove();
  box.querySelector(".vid-screen").hidden = true;
  box.querySelector(".vid-ctl").innerHTML =
    `<span class="hint">Lecture impossible ici.</span>
     <a class="chip" href="${esc(box.dataset.orig)}" target="_blank" rel="noopener">Ouvrir la vidéo sur le site FIVB</a>`;
}

function setLabel(box) {
  const v = box.querySelector("video"), play = box.querySelector("[data-v=play]"), stop = box.querySelector("[data-v=stop]");
  if (!play || !stop) return; // lecteur remplacé par le lien de secours
  play.textContent = v && !v.paused && !v.ended ? "Pause" : "Lecture";
  stop.disabled = !v || (v.paused && v.currentTime === 0);
}

function ensureVideo(box) {
  let v = box.querySelector("video");
  if (v) return v;
  v = document.createElement("video");
  v.src = box.dataset.src;
  v.preload = "metadata";
  v.playsInline = true;
  v.disablePictureInPicture = true;
  v.setAttribute("controlslist", "nodownload noplaybackrate");
  v.addEventListener("error", () => fallback(box));
  for (const ev of ["play", "pause", "ended", "seeked"]) v.addEventListener(ev, () => setLabel(box));
  v.addEventListener("click", () => (v.paused ? v.play().catch(() => fallback(box)) : v.pause()));
  const screen = box.querySelector(".vid-screen");
  screen.hidden = false;
  screen.appendChild(v);
  return v;
}

/** Gère les clics sur les boutons des lecteurs contenus dans root (délégation d'événements). */
export function bindPlayers(root) {
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-v]");
    if (!b) return;
    const box = b.closest(".vid");
    if (b.dataset.v === "play") {
      const v = ensureVideo(box);
      if (v.paused || v.ended) {
        for (const other of root.querySelectorAll("video")) if (other !== v) other.pause(); // une seule vidéo à la fois
        v.play().catch(() => fallback(box));
      } else v.pause();
    }
    if (b.dataset.v === "stop") {
      const v = box.querySelector("video");
      if (v) { v.pause(); v.currentTime = 0; setLabel(box); }
    }
  });
}
