/* ==========================================================================
   TEBAK DADU — Retro-Pop Editorial Collage
   Progressive enhancement only: every form works without JavaScript.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Stage 1: dice-count preview sync ---------- */
  var dicePreview = document.querySelector("[data-dice-preview]");
  if (dicePreview) {
    var counter = dicePreview.querySelector("[data-dice-count]");
    var previewDice = dicePreview.querySelectorAll("[data-die]");

    var updatePreview = function (value) {
      var count = parseInt(value, 10);
      if (!count || count < 1 || count > 3) count = 1;

      previewDice.forEach(function (die, index) {
        die.hidden = index >= count;
      });
      if (counter) counter.textContent = String(count);
    };

    document
      .querySelectorAll('input[name="jumlah_dadu"]')
      .forEach(function (radio) {
        radio.addEventListener("change", function () {
          if (radio.checked) updatePreview(radio.value);
        });
      });

    var checkedNow = document.querySelector(
      'input[name="jumlah_dadu"]:checked'
    );
    if (checkedNow) updatePreview(checkedNow.value);
  }

  /* ---------- Stage 2: total stepper buttons ---------- */
  var totalInput = document.getElementById("tebakan_total");
  if (totalInput) {
    var stepButtons = document.querySelectorAll("[data-total-step]");
    var min = parseInt(totalInput.getAttribute("min"), 10);
    var max = parseInt(totalInput.getAttribute("max"), 10);

    var clamp = function (value) {
      if (!isNaN(min) && value < min) return min;
      if (!isNaN(max) && value > max) return max;
      return value;
    };

    stepButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var delta = parseInt(button.getAttribute("data-total-step"), 10) || 0;
        var current = parseInt(totalInput.value, 10);

        if (isNaN(current)) {
          current = delta > 0 ? (isNaN(min) ? 1 : min) : (isNaN(max) ? 1 : max);
        } else {
          current += delta;
        }

        totalInput.value = String(clamp(current));
        totalInput.dispatchEvent(new Event("input", { bubbles: true }));
        totalInput.dispatchEvent(new Event("change", { bubbles: true }));
        totalInput.focus({ preventScroll: true });
      });
    });
  }

  /* ---------- Stage 3: subtle confetti drift on winning results ---------- */
  var confetti = document.querySelector(".result__confetti");
  if (confetti && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var pieces = confetti.querySelectorAll("span");
    pieces.forEach(function (piece, index) {
      piece.animate(
        [
          { transform: "translateY(0) rotate(0deg)" },
          { transform: "translateY(-7px) rotate(" + (index % 2 ? 14 : -12) + "deg)" }
        ],
        {
          duration: 1800 + index * 140,
          iterations: Infinity,
          direction: "alternate",
          easing: "ease-in-out"
        }
      );
    });
  }
})();
