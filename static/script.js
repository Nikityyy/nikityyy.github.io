window.addEventListener("unhandledrejection", function (event) {
	if (event.reason && event.reason.name === "InvalidStateError" && event.reason.message.includes("Transition")) {
		event.preventDefault();
	}
});

document.addEventListener("DOMContentLoaded", function () {
	/* Yield to browser after DOM parse — breaks up the long task Lighthouse flags */
	setTimeout(function () {
	const nativeHapticPatterns = {
		nudge: [24, 64, 16],
		success: [50, 50, 50],
		error: [50, 50, 50, 50, 50],
		buzz: 180
	};
	let webHaptics;
	let webHapticsPromise;
	const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	function debounce(callback, delay) {
		let timer;
		return function (...args) {
			clearTimeout(timer);
			timer = setTimeout(function () {
				clearTimeout(timer);
				callback(...args);
			}, delay);
		};
	}

	function loadWebHaptics() {
		if (webHaptics) return Promise.resolve(webHaptics);
		if (!webHapticsPromise) {
			webHapticsPromise = import("https://esm.sh/web-haptics@0.0.6").then(function (module) {
				webHaptics = new module.WebHaptics();
				return webHaptics;
			}).catch(function () {
				webHapticsPromise = null;
				return null;
			});
		}
		return webHapticsPromise;
	}

	function resolveNativePattern(name) {
		const aliases = {
			tap: "nudge",
			select: "nudge",
			play: "success",
			pause: "nudge"
		};
		return nativeHapticPatterns[name] || nativeHapticPatterns[aliases[name]] || nativeHapticPatterns.nudge;
	}

	function resolveWebPreset(name) {
		const aliases = {
			tap: "nudge",
			select: "nudge",
			play: "success",
			pause: "nudge"
		};
		return aliases[name] || name;
	}

	function triggerHaptic(name) {
		const nativePattern = resolveNativePattern(name);
		if ("vibrate" in navigator && nativePattern) {
			navigator.vibrate(nativePattern);
		}
		loadWebHaptics().then(function (haptics) {
			if (haptics) haptics.trigger(resolveWebPreset(name));
		});
	}

	window.siteHaptics = {
		trigger: triggerHaptic,
		patterns: nativeHapticPatterns
	};

	let chartScriptPromise;
	function loadChartScript() {
		if (typeof Chart !== "undefined") return Promise.resolve();
		if (!chartScriptPromise) {
			chartScriptPromise = new Promise(function (resolve, reject) {
				const script = document.createElement("script");
				script.src = "https://cdn.jsdelivr.net/npm/chart.js@4.5.0/dist/chart.umd.min.js";
				script.integrity = "sha256-Lye89HGy1p3XhJT24hcvsoRw64Q4IOL5a7hdOflhjTA=";
				script.crossOrigin = "anonymous";
				script.async = true;
				script.onload = resolve;
				script.onerror = reject;
				document.head.appendChild(script);
			});
		}
		return chartScriptPromise;
	}

	const portrait = document.querySelector("#about-me .side img");
	if (portrait) {
		new IntersectionObserver(function (entries, observer) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					entry.target.classList.add("visible");
					observer.unobserve(entry.target);
				}
			});
		}, {
			threshold: 0.1
		}).observe(portrait);
	}

	let cryptoChart;
	const renderCryptoChart = debounce(function () {
		const canvas = document.getElementById("cryptoChart");
		if (!canvas || typeof Chart === "undefined") return;

		const ctx = canvas.getContext("2d");
		const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
		gradient.addColorStop(0, "rgba(212, 180, 131, 0.5)");
		gradient.addColorStop(1, "rgba(212, 180, 131, 0)");

		if (cryptoChart) cryptoChart.destroy();
		cryptoChart = new Chart(ctx, {
			type: "line",
			data: {
				labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
				datasets: [{
					label: "Portfolio Value",
					data: [100, 105, 103, 110, 115, 120, 125],
					borderColor: "#D4B483",
					backgroundColor: gradient,
					fill: true,
					tension: 0.3,
					pointRadius: 3,
					pointBackgroundColor: "#D4B483"
				}]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: {
					legend: false,
					tooltip: {
						intersect: false
					}
				},
				scales: {
					x: {
						grid: {
							color: "rgba(255,255,255,0.05)"
						},
						ticks: {
							color: "#ccc"
						}
					},
					y: {
						grid: {
							color: "rgba(255,255,255,0.05)"
						},
						ticks: {
							color: "#ccc"
						}
					}
				}
			}
		});
	}, 250);

	const cryptoSection = document.getElementById("crypto");
	if (cryptoSection) {
		new IntersectionObserver(function (entries, observer) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					loadChartScript().then(renderCryptoChart).catch(function () {});
					observer.unobserve(entry.target);
				}
			});
		}, {
			rootMargin: "200px 0px"
		}).observe(cryptoSection);
	}
	let lastCryptoWidth = window.innerWidth;
	window.addEventListener("resize", function() {
		if (window.innerWidth !== lastCryptoWidth) {
			lastCryptoWidth = window.innerWidth;
			renderCryptoChart();
		}
	});

	let sophiaChart;
	const renderSophiaChart = debounce(function () {
		const canvas = document.getElementById("sophiaChart");
		if (!canvas || typeof Chart === "undefined") return;

		const ctx = canvas.getContext("2d");
		if (sophiaChart) sophiaChart.destroy();
		sophiaChart = new Chart(ctx, {
			type: "bar",
			data: {
				labels: ["Float32", "BFloat16", "Float16"],
				datasets: [{
					label: "Original SophiaG",
					data: [38.66, 16.53, 16.34],
					backgroundColor: "#A4B8C4",
					borderColor: "#A4B8C4",
					borderWidth: 1
				}, {
					label: "AdamW (fused)",
					data: [12.8, 11.31, 11.39],
					backgroundColor: "#888888",
					borderColor: "#888888",
					borderWidth: 1
				}, {
					label: "Triton SophiaG",
					data: [12.98, 6.51, 6.39],
					backgroundColor: "#D4B483",
					borderColor: "#D4B483",
					borderWidth: 1
				}]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: {
					legend: {
						position: "top",
						labels: {
							color: "#1c1c1c"
						}
					},
					tooltip: {
						callbacks: {
							label: function (context) {
								let label = context.dataset.label || "";
								if (label) label += ": ";
								if (context.parsed.y !== null) label += context.parsed.y + " ms/step";
								return label;
							}
						}
					}
				},
				scales: {
					x: {
						grid: {
							color: "rgba(0,0,0,0.05)"
						},
						ticks: {
							color: "#333"
						}
					},
					y: {
						beginAtZero: true,
						title: {
							display: true,
							text: "Time (ms/step)",
							color: "#333"
						},
						grid: {
							color: "rgba(0,0,0,0.05)"
						},
						ticks: {
							color: "#333"
						}
					}
				}
			}
		});
	}, 250);

	const sophiaSection = document.getElementById("sophia");
	if (sophiaSection) {
		new IntersectionObserver(function (entries, observer) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					loadChartScript().then(renderSophiaChart).catch(function () {});
					observer.unobserve(entry.target);
				}
			});
		}, {
			rootMargin: "200px 0px"
		}).observe(sophiaSection);
	}
	let lastSophiaWidth = window.innerWidth;
	window.addEventListener("resize", function() {
		if (window.innerWidth !== lastSophiaWidth) {
			lastSophiaWidth = window.innerWidth;
			renderSophiaChart();
		}
	});

	const nav = document.querySelector(".nav");
	const backToTop = document.querySelector(".back-to-top");

	if (nav) {
		const navIndicator = nav.querySelector(".nav-indicator");
		const navLinks = Array.from(nav.querySelectorAll('a[href^="#"]'));
		const navItems = navLinks.map(function (link) {
			const id = link.getAttribute("href").slice(1);
			return {
				id: id,
				link: link,
				target: document.getElementById(id)
			};
		}).filter(function (item) {
			return item.target;
		});

		let isProgrammaticScroll = false;
		let programmaticTimer;
		let programmaticTarget = null;
		let programmaticStartedAt = 0;
		let contactLastMaxScroll = 0;
		let userHasScrolled = false;

		function moveIndicator(link) {
			if (!link || !navIndicator) return;
			navIndicator.style.width = link.offsetWidth + "px";
			navIndicator.style.transform = "translateX(" + link.offsetLeft + "px)";
		}

		function setActiveLink(link) {
			if (!link) return;
			navLinks.forEach(function (item) {
				item.classList.toggle("active", item === link);
			});
			moveIndicator(link);
		}

		function scrollTop() {
			return window.scrollY || document.documentElement.scrollTop || 0;
		}

		function documentHeight() {
			const body = document.body;
			const html = document.documentElement;
			return Math.max(body.scrollHeight, body.offsetHeight, html.clientHeight, html.scrollHeight, html.offsetHeight);
		}

		function maxScrollTop() {
			const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
			return Math.max(0, documentHeight() - viewportHeight);
		}

		function targetTop(target) {
			return target.getBoundingClientRect().top + scrollTop();
		}

		function resolveActiveLink() {
			if (!navItems.length) return null;

			const top = scrollTop();
			const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
			const bottom = top + viewportHeight;
			const totalHeight = documentHeight();
			const marker = top + viewportHeight * 0.56;
			const contactItem = navItems.find(function (item) {
				return item.id === "contact";
			});

			if (contactItem) {
				const contactTop = targetTop(contactItem.target);
				if (bottom >= totalHeight - 4 || contactTop <= top + viewportHeight * 0.82) {
					return contactItem.link;
				}
			}

			let current = navItems[0];
			navItems.forEach(function (item) {
				if (item.id === "contact") return;
				if (targetTop(item.target) <= marker) {
					current = item;
				}
			});

			return current.link;
		}

		function hasReachedProgrammaticTarget() {
			if (!programmaticTarget) return true;

			const top = scrollTop();
			const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

			if (programmaticTarget.id === "contact") {
				return top + viewportHeight >= documentHeight() - 6;
			}

			return Math.abs(top - targetTop(programmaticTarget)) <= 8;
		}

		function finishProgrammaticScroll() {
			isProgrammaticScroll = false;
			programmaticTarget = null;
			contactLastMaxScroll = 0;
			clearTimeout(programmaticTimer);
			updateActiveNav({
				force: true
			});
		}

		function scrollToPageBottom(options) {
			const immediate = options && options.immediate;
			const destination = maxScrollTop();
			contactLastMaxScroll = destination;

			window.scrollTo({
				top: destination,
				behavior: reduceMotion || immediate ? "auto" : "smooth"
			});
		}

		function scheduleProgrammaticCheck(delay) {
			clearTimeout(programmaticTimer);
			programmaticTimer = setTimeout(function () {
				if (!isProgrammaticScroll) return;
				if (hasReachedProgrammaticTarget()) {
					finishProgrammaticScroll();
					return;
				}

				if (programmaticTarget && programmaticTarget.id === "contact") {
					const nextMaxScroll = maxScrollTop();
					if (nextMaxScroll > contactLastMaxScroll + 2) {
						scrollToPageBottom();
					}
				}

				if (Date.now() - programmaticStartedAt > 9000) {
					isProgrammaticScroll = false;
					programmaticTarget = null;
					contactLastMaxScroll = 0;
					return;
				}

				scheduleProgrammaticCheck(180);
			}, delay);
		}

		function updateActiveNav(options) {
			if (isProgrammaticScroll && !(options && options.force)) {
				if (hasReachedProgrammaticTarget()) {
					finishProgrammaticScroll();
					return;
				}
				scheduleProgrammaticCheck(180);
				return;
			}
			setActiveLink(resolveActiveLink());
			if (backToTop) {
				const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;
				backToTop.classList.toggle("is-visible", currentScroll > 300);
			}
		}

		function scrollToTarget(target, options) {
			if (!target) return;

			isProgrammaticScroll = true;
			programmaticTarget = target;
			programmaticStartedAt = Date.now();
			clearTimeout(programmaticTimer);

			const id = target.id;
			const immediate = options && options.immediate;
			const forceBottom = id === "contact";
			if (forceBottom) {
				scrollToPageBottom({
					immediate: immediate || reduceMotion
				});
			} else {
				target.scrollIntoView({
					behavior: reduceMotion || immediate ? "auto" : "smooth",
					block: "start"
				});
			}

			history.replaceState(null, "", "#" + id);
			if (forceBottom) {
				window.setTimeout(function () {
					if (isProgrammaticScroll && programmaticTarget === target && maxScrollTop() > contactLastMaxScroll + 2) {
						scrollToPageBottom();
					}
				}, 250);
				window.setTimeout(function () {
					if (isProgrammaticScroll && programmaticTarget === target && maxScrollTop() > contactLastMaxScroll + 2) {
						scrollToPageBottom();
					}
				}, 900);
			}
			scheduleProgrammaticCheck(reduceMotion || immediate ? 60 : 180);
		}

		navLinks.forEach(function (link) {
			function handleNavClick(event) {
				event.preventDefault();
				triggerHaptic("select");
				setActiveLink(event.currentTarget);
				const target = document.getElementById(event.currentTarget.getAttribute("href").slice(1));
				scrollToTarget(target);
			}
			link.addEventListener("click", handleNavClick);
			link.addEventListener("touchstart", handleNavClick, { passive: false });
		});

		if (backToTop) {
			function handleBackToTop(event) {
				event.preventDefault();
				triggerHaptic("nudge");
				scrollToTarget(document.getElementById("home"));
			}
			backToTop.addEventListener("click", handleBackToTop);
			backToTop.addEventListener("touchstart", handleBackToTop, { passive: false });
		}

		document.addEventListener("click", function (event) {
			const targetLink = event.target.closest('a[href^="#"]');
			if (!targetLink) return;
			if (targetLink.closest(".nav") || targetLink.closest(".back-to-top")) return;

			const id = targetLink.getAttribute("href").slice(1);
			const target = document.getElementById(id);
			if (!target) return;

			event.preventDefault();
			triggerHaptic("nudge");

			const navMatch = navLinks.find(function (link) {
				return link.getAttribute("href") === "#" + id;
			});
			if (navMatch) setActiveLink(navMatch);
			scrollToTarget(target);
		});

		const requestNavUpdate = function () {
			requestAnimationFrame(function () {
				updateActiveNav();
			});
		};



		window.addEventListener("scroll", requestNavUpdate, {
			passive: true
		});

		["wheel", "touchstart", "keydown"].forEach(function (eventName) {
			window.addEventListener(eventName, function () {
				userHasScrolled = true;
			}, {
				once: true,
				passive: true
			});
		});

		window.addEventListener("resize", function () {
			updateActiveNav({
				force: true
			});
		});

		window.addEventListener("load", function () {
			updateActiveNav({
				force: true
			});
		});

		window.addEventListener("pageshow", function () {
			updateActiveNav({
				force: true
			});
		});

		if (document.fonts && document.fonts.ready) {
			document.fonts.ready.then(function () {
				updateActiveNav({
					force: true
				});
			});
		}

		updateActiveNav({
			force: true
		});

		setTimeout(function () {
			updateActiveNav({
				force: true
			});
		}, 250);
	}

	document.querySelectorAll("video").forEach(function (video) {
		function playVideo() {
			const playAttempt = video.play();
			if (playAttempt && typeof playAttempt.catch === "function") {
				playAttempt.catch(function () {});
			}
		}

		if (reduceMotion) {
			video.removeAttribute("autoplay");
			video.pause();
		}

		video.addEventListener("click", function () {
			triggerHaptic(video.paused ? "play" : "pause");
			if (video.paused) {
				playVideo();
			} else {
				video.pause();
			}
		});
	});

	document.querySelectorAll(".recognition-links a, .thesis-cover, .button-link").forEach(function (element) {
		element.addEventListener("pointerdown", function (event) {
			if (event.pointerType === "mouse" && event.button !== 0) return;
			triggerHaptic("tap");
		}, {
			passive: true
		});
	});
	}, 0);
});
