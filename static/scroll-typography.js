(function () {
	var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	var isMobile = window.matchMedia("(max-width: 768px)").matches;
	var gsap = window.gsap;

	if (reduceMotion || !gsap || !("IntersectionObserver" in window)) return;

	var blurIn = isMobile ? {} : { filter: "blur(8px)" };
	var blur7In = isMobile ? {} : { filter: "blur(7px)" };
	var blurOut = isMobile ? {} : { filter: "blur(0px)" };
	var blurClear = isMobile ? "transform,willChange" : "transform,filter,willChange";

	function escapeHtml(value) {
		return value.replace(/[&<>"']/g, function (char) {
			return {
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				'"': "&quot;",
				"'": "&#39;"
			}[char];
		});
	}

	function splitWords(element) {
		if (element.dataset.typoSplit === "true") {
			return element.querySelectorAll(".typo-word-inner");
		}

		var text = element.textContent.trim();
		var words = text.split(/\s+/);

		var html = words.map(function (word) {
			return '<span class="typo-word"><span class="typo-word-inner">' + escapeHtml(word) + '</span></span>';
		}).join(" ");

		element.setAttribute("aria-label", text);
		element.innerHTML = html;
		element.dataset.typoSplit = "true";

		return element.querySelectorAll(".typo-word-inner");
	}

	function revealTextBlock(element) {
		var anchors = element.querySelectorAll("a, strong, em, .accent, .accent-primary");
		var timeline = gsap.timeline();

		timeline.fromTo(element, Object.assign({
			autoAlpha: 0,
			y: 18
		}, blurIn), Object.assign({
			autoAlpha: 1,
			y: 0,
			duration: 0.78,
			ease: "expo.out",
			overwrite: "auto",
			clearProps: "all"
		}, blurOut));

		if (anchors.length) {
			timeline.fromTo(anchors, {
				backgroundPosition: "100% 100%"
			}, {
				backgroundPosition: "0% 100%",
				duration: 0.48,
				ease: "power3.out",
				stagger: 0.025,
				clearProps: "backgroundPosition"
			}, 0.24);
		}
	}

	function revealHeading(element) {
		var words = splitWords(element);

		gsap.to(words, Object.assign({
			autoAlpha: 1,
			yPercent: 0,
			rotateX: 0,
			duration: 0.86,
			ease: "expo.out",
			stagger: {
				each: 0.045,
				from: "start"
			},
			onComplete: function () {
				element.dataset.typoRevealed = "true";
			},
			clearProps: "all"
		}, blurOut));
	}

	function revealMedia(element) {
		gsap.to(element, {
			autoAlpha: 1,
			y: 0,
			rotation: 0,
			duration: 1.45,
			ease: "power3.out",
			clearProps: "all",
			onStart: function () {
				if (element.tagName.toLowerCase() === "video") {
					element.play().catch(function () {});
				}
			}
		});
	}

	function revealElement(element, observer) {
		if (element.dataset.typoRevealing === "true") return;

		element.dataset.typoRevealing = "true";
		if (observer) observer.unobserve(element);

		if (element.matches(".title, .text-heading")) {
			revealHeading(element);
		} else if (element.matches(".recognition-kicker, .recognition-links")) {
			gsap.to(element, Object.assign({
				autoAlpha: 1,
				y: 0,
				duration: 0.64,
				ease: "power3.out",
				clearProps: "all"
			}, blurOut));
		} else if (element.classList.contains("media-reveal")) {
			revealMedia(element);
		} else {
			revealTextBlock(element);
		}
	}

	function isInRevealRange(element) {
		var rect = element.getBoundingClientRect();
		var viewportHeight = window.innerHeight || document.documentElement.clientHeight;

		return rect.top < viewportHeight * 0.86 && rect.bottom > viewportHeight * 0.04;
	}

	function init() {
		var headingTargets = document.querySelectorAll(
			"main > section:not(.hero) .title, .text-heading"
		);

		var textTargets = document.querySelectorAll(
			"main > section:not(.hero) .text-container > p:not(.created-by):not(.recognition-links), .recognition-card > div > p:not(.recognition-kicker):not(.recognition-links), .chart-note"
		);

		var simpleTargets = document.querySelectorAll(
			".recognition-kicker, .recognition-links"
		);

		var mediaTargets = document.querySelectorAll(
			"main > section:not(.hero) .recognition-card img, main > section:not(.hero) .thesis-cover, main > section:not(.hero) .video, main > section:not(.hero) .project-proof"
		);

		headingTargets.forEach(function (element) {
			var words = splitWords(element);

			gsap.set(words, Object.assign({
				autoAlpha: 0,
				yPercent: 110,
				rotateX: 18,
				transformOrigin: "50% 100%",
				willChange: "transform, opacity"
			}, blurIn));
		});

		textTargets.forEach(function (element) {
			gsap.set(element, Object.assign({
				autoAlpha: 0,
				y: 18,
				willChange: "transform, opacity"
			}, blurIn));
		});

		simpleTargets.forEach(function (element) {
			gsap.set(element, Object.assign({
				autoAlpha: 0,
				y: 16,
				willChange: "transform, opacity"
			}, blur7In));
		});

		mediaTargets.forEach(function (element) {
			element.classList.add("media-reveal");

			gsap.set(element, {
				autoAlpha: 0,
				y: 30,
				rotation: element.matches("video") ? 0 : -1.6,
				transformOrigin: "50% 50%",
				willChange: "transform, opacity"
			});
		});

		var observer = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (!entry.isIntersecting) return;
				revealElement(entry.target, observer);
			});
		}, {
			rootMargin: "0px 0px -16% 0px",
			threshold: 0.18
		});

		var allTargets = [];

		headingTargets.forEach(function (element) {
			allTargets.push(element);
			observer.observe(element);
		});

		textTargets.forEach(function (element) {
			allTargets.push(element);
			observer.observe(element);
		});

		simpleTargets.forEach(function (element) {
			allTargets.push(element);
			observer.observe(element);
		});

		mediaTargets.forEach(function (element) {
			allTargets.push(element);
			observer.observe(element);
		});

		requestAnimationFrame(function () {
			allTargets.forEach(function (element) {
				if (isInRevealRange(element)) {
					revealElement(element, observer);
				}
			});
		});
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init, { once: true });
	} else {
		init();
	}
}());
