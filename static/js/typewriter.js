console.log("typewriter.js loaded");

(function () {
	function toInt(val, fallback) {
		const n = parseInt(val, 10);
		return Number.isFinite(n) ? n : fallback;
	}

	function sleep(ms) {
		return new Promise((r) => setTimeout(r, ms));
	}


	async function typeOne(el) {
		const full = el.dataset.text ?? "";
		const baseSpeed = toInt(el.dataset.speed, 35); // ms per char
		const startDelay = toInt(el.dataset.start, 0); // ms
		const loop = el.dataset.loop === "1";
		const pause = toInt(el.dataset.pause, 1200); // ms between loops
		const random = el.dataset.random === "1";


		// Respect user preference
        const respectMotion = (el.dataset.respectMotion ?? "1") === "1";
		const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
        if (respectMotion && reduceMotion) {
			el.textContent = full;
			el.classList.add("tw-done");
			return;
		}

		await sleep(startDelay);

		while (true) {
			el.classList.remove("tw-done");
			el.textContent = "";

			for (let i = 0; i < full.length; i++) {
				el.textContent += full[i];

				// Add a little human-ish irregularity if desired
				let jitter = 0;
				if (random) {
					// small +/- jitter, plus slightly longer pauses on punctuation
					const ch = full[i];
					jitter += Math.floor((Math.random() - 0.5) * baseSpeed * 0.6);
					if (/[.,!?;:]/.test(ch)) jitter += baseSpeed * 6;
				}

				const nextDelay = Math.max(5, baseSpeed + jitter);
				await sleep(nextDelay);
			}

			el.classList.add("tw-done");

			if (!loop) break;

			await sleep(pause);
		}
	}

	function init() {
		const nodes = document.querySelectorAll(".tw[data-text]");
		nodes.forEach((el) => {
			// Prevent double-init if hot-reload or partial rerenders happen
			if (el.dataset.twInit === "1") return;

			el.dataset.twInit = "1";
			typeOne(el);
		});
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init);
	} else {
		init();
	}
})();
