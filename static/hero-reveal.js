(function () {
	function sleep(ms) {
		return new Promise(function (resolve) {
			window.setTimeout(resolve, ms);
		});
	}

	function waitForDom() {
		if (document.readyState !== "loading") return Promise.resolve();
		return new Promise(function (resolve) {
			document.addEventListener("DOMContentLoaded", resolve, { once: true });
		});
	}

	function waitForImage(img) {
		if (!img || img.complete) return Promise.resolve();
		if ("decode" in img) {
			return img.decode().catch(function () { });
		}
		return new Promise(function (resolve) {
			img.addEventListener("load", resolve, { once: true });
			img.addEventListener("error", resolve, { once: true });
		});
	}

	function finishLoading() {
		var root = document.documentElement;
		root.classList.remove("is-loading");

		if (window.location.hash) {
			var target = document.getElementById(window.location.hash.slice(1));
			if (target) {
				target.scrollIntoView({ behavior: "auto", block: "start" });
			}
		}

		root.classList.add("is-loaded");
		window.setTimeout(function () {
			var loader = document.querySelector(".site-loader");
			if (loader) loader.remove();
			root.classList.remove("is-loaded");
		}, 520);
	}

	function splitName(name) {
		var text = name.textContent.trim();
		var words = text.split(/\s+/);
		var html = words.map(function (word) {
			var letters = Array.from(word).map(function (letter) {
				return '<span class="hero-name-char">' + letter + '</span>';
			}).join("");
			return '<span class="hero-name-word">' + letters + '</span>';
		}).join(" ");

		name.setAttribute("aria-label", text);
		name.innerHTML = html;
		return name.querySelectorAll(".hero-name-char");
	}

	async function launchHeroReveal() {
		var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		var gsap = window.gsap;
		var bg = document.querySelector(".hero-bg");
		var frame = document.querySelector(".hero-frame");
		var media = document.querySelector(".hero-media");
		var topLineItems = document.querySelectorAll(".hero-topline span, .hero-topline a");
		var name = document.querySelector(".hero-name");

		await waitForDom();
		await Promise.race([waitForImage(bg), sleep(1200)]);
		if (document.fonts && document.fonts.ready) {
			await Promise.race([document.fonts.ready, sleep(900)]);
		}

		if (!frame || !media || !name || reduceMotion || !gsap) {
			finishLoading();
			return;
		}

		var nameChars = splitName(name);
		var isMobile = window.matchMedia("(max-width: 768px)").matches;

		gsap.set(frame, { autoAlpha: 0 });
		gsap.set(media, { scale: 1.12, yPercent: 2.5, transformOrigin: "50% 50%" });
		gsap.set(topLineItems, { autoAlpha: 0, y: -14 });
		gsap.set(name, { autoAlpha: 1 });

		var charInitial = {
			autoAlpha: 0,
			yPercent: 118,
			rotateX: 24,
			transformOrigin: "50% 100%"
		};
		if (!isMobile) charInitial.filter = "blur(10px)";
		gsap.set(nameChars, charInitial);

		var charReveal = {
			autoAlpha: 1,
			yPercent: 0,
			rotateX: 0,
			duration: 0.92,
			ease: "expo.out",
			stagger: {
				each: 0.032,
				from: "start"
			},
			clearProps: "all"
		};
		if (!isMobile) charReveal.filter = "blur(0px)";

		requestAnimationFrame(function () {
			finishLoading();
			gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.08 })
				.to(frame, { autoAlpha: 1, duration: 0.55 }, 0)
				.to(media, { scale: 1, yPercent: 0, duration: 1.45, ease: "expo.out" }, 0)
				.to(topLineItems, { autoAlpha: 1, y: 0, duration: 0.68, stagger: 0.08 }, 0.34)
				.to(nameChars, charReveal, 0.48);
		});
	}

	launchHeroReveal();
}());
