(function () {
	var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	var gsap = window.gsap;

	function initPortraitTilt() {
		var portrait = document.querySelector("#about-me .side img");
		if (!portrait || reduceMotion || !gsap) return;

		portrait.classList.add("is-tiltable");
		gsap.set(portrait, {
			transformPerspective: 900,
			transformOrigin: "50% 50%",
			force3D: true
		});

		var rotateXTo = gsap.quickTo(portrait, "rotationX", {
			duration: 0.28,
			ease: "power3.out"
		});
		var rotateYTo = gsap.quickTo(portrait, "rotationY", {
			duration: 0.28,
			ease: "power3.out"
		});
		var scaleTo = gsap.quickTo(portrait, "scale", {
			duration: 0.28,
			ease: "power3.out"
		});

		portrait.addEventListener("pointerenter", function (event) {
			if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
			portrait.classList.add("is-tilting");
		});

		portrait.addEventListener("pointermove", function (event) {
			if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

			var rect = portrait.getBoundingClientRect();
			var x = (event.clientX - rect.left) / rect.width - 0.5;
			var y = (event.clientY - rect.top) / rect.height - 0.5;

			rotateXTo(y * -7);
			rotateYTo(x * 9);
			scaleTo(1.018);
		});

		portrait.addEventListener("pointerleave", function () {
			rotateXTo(0);
			rotateYTo(0);
			scaleTo(1);
		});
	}

	function initCopyEmailFeedback() {
		var button = document.querySelector(".copy-email");
		if (!button) return;
		var text = button.querySelector(".copy-email-text");
		var email = button.dataset.email || "";
		var resetTimer;

		function copyText(value) {
			function fallbackCopy() {
				var textarea = document.createElement("textarea");
				textarea.value = value;
				textarea.setAttribute("readonly", "");
				textarea.style.position = "fixed";
				textarea.style.opacity = "0";
				document.body.appendChild(textarea);
				textarea.select();
				document.execCommand("copy");
				textarea.remove();
			}

			if (navigator.clipboard && window.isSecureContext) {
				return navigator.clipboard.writeText(value).catch(function () {
					fallbackCopy();
				});
			}

			fallbackCopy();
			return Promise.resolve();
		}

		button.addEventListener("click", function () {
			copyText(email).then(function () {
				window.clearTimeout(resetTimer);
				if (window.siteHaptics) window.siteHaptics.trigger("success");

				button.classList.add("copied");
				button.setAttribute("aria-label", "Email copied");
				if (text) text.textContent = email;

				if (gsap) {
					gsap.fromTo(button, {
						scale: 0.97
					}, {
						scale: 1,
						duration: 0.42,
						ease: "elastic.out(1, 0.55)",
						overwrite: "auto"
					});
				}

				resetTimer = window.setTimeout(function () {
					button.classList.remove("copied");
					button.setAttribute("aria-label", "Copy email address");
				}, 1800);
			}).catch(function () {
				if (text) text.textContent = email;
			});
		});
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", function () {
			initPortraitTilt();
			initCopyEmailFeedback();
		}, { once: true });
	} else {
		initPortraitTilt();
		initCopyEmailFeedback();
	}
}());
