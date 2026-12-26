(() => {
  "use strict";

  const canvas = document.getElementById("geo");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  if (!context) return;

  const SIDE = 64;
  const ROW_HEIGHT = SIDE * Math.sqrt(3) / 2;
  const PERIOD_MS = 12000;
  const WAVELENGTH = 1600;
  const REST_ALPHA = 0.07;
  const PEAK_ALPHA = 0.16;
  const GOLD = "222, 188, 113";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let width = 0;
  let height = 0;
  let frameId = null;

  // Brightness of the light at one point of the page. The wave travels
  // diagonally from the top left to the bottom right, one cycle every
  // 12 seconds. A smoothstep curve keeps it free of visible steps.
  function alphaAt(pageX, pageY, time) {
    const diagonal = (pageX + pageY) / Math.SQRT2;
    const phase = (diagonal / WAVELENGTH - time / PERIOD_MS) * Math.PI * 2;
    const wave = 0.5 + 0.5 * Math.sin(phase);
    const eased = wave * wave * (3 - 2 * wave);
    return REST_ALPHA + (PEAK_ALPHA - REST_ALPHA) * eased;
  }

  // Each line is drawn once, with a gradient along it, so the light
  // changes smoothly along the line instead of jumping per triangle.
  function drawLine(x1, y1, pageX1, pageY1, x2, y2, pageX2, pageY2, time) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.hypot(dx, dy);
    const extendX = dx / length * 0.6;
    const extendY = dy / length * 0.6;

    const gradient = context.createLinearGradient(x1, y1, x2, y2);
    gradient.addColorStop(0, `rgba(${GOLD}, ${alphaAt(pageX1, pageY1, time)})`);
    gradient.addColorStop(1, `rgba(${GOLD}, ${alphaAt(pageX2, pageY2, time)})`);

    context.strokeStyle = gradient;
    context.beginPath();
    context.moveTo(x1 - extendX, y1 - extendY);
    context.lineTo(x2 + extendX, y2 + extendY);
    context.stroke();
  }

  function draw(time) {
    context.clearRect(0, 0, width, height);
    context.lineWidth = 1;

    const scrollY = 0; // Fixed to the screen: scrolling does not move the pattern.
    const firstRow = Math.floor(scrollY / ROW_HEIGHT) - 1;
    const lastRow = Math.ceil((scrollY + height) / ROW_HEIGHT) + 1;
    const firstColumn = -2;
    const lastColumn = Math.ceil(width / SIDE) + 1;

    for (let row = firstRow; row <= lastRow; row++) {
      const pageY = row * ROW_HEIGHT;
      const y = pageY - scrollY;
      const offset = ((row % 2) + 2) % 2 * SIDE / 2;

      for (let column = firstColumn; column <= lastColumn; column++) {
        const x = column * SIDE + offset;

        // The horizontal side of the triangle.
        drawLine(x, y, x, pageY, x + SIDE, y, x + SIDE, pageY, time);
        // The two sloping sides down to the next row. Drawing them only
        // from the upper row means every shared side is drawn once.
        drawLine(
          x, y, x, pageY,
          x - SIDE / 2, y + ROW_HEIGHT, x - SIDE / 2, pageY + ROW_HEIGHT,
          time
        );
        drawLine(
          x, y, x, pageY,
          x + SIDE / 2, y + ROW_HEIGHT, x + SIDE / 2, pageY + ROW_HEIGHT,
          time
        );
      }
    }
  }

  function stop() {
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
  }

  function frame(time) {
    frameId = null;
    draw(time);
    if (!document.hidden && !reduceMotion.matches) {
      frameId = requestAnimationFrame(frame);
    }
  }

  function start() {
    if (frameId === null && !document.hidden && !reduceMotion.matches) {
      frameId = requestAnimationFrame(frame);
    }
  }

  function resize() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    if (reduceMotion.matches) {
      draw(0);
    } else {
      start();
    }
  }

  window.addEventListener("resize", resize);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
    } else if (reduceMotion.matches) {
      draw(0);
    } else {
      start();
    }
  });

  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", () => {
      if (reduceMotion.matches) {
        stop();
        draw(0);
      } else {
        start();
      }
    });
  }

  resize();
})();
