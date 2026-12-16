/**
 * Retro Chill Background Music & Sound Effects (Web Audio API)
 * Zero external audio files required — works 100% offline.
 */
(function () {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  let ctx = null;
  let isMuted = localStorage.getItem("retro_audio_muted") === "true";
  let isPlaying = false;
  let loopTimer = null;
  let masterGain = null;
  let bgmAudio = null;
  let useMp3 = true;

  const BGM_SRC = "/static/audio/beneath_the_mask.mp3";

  // Chill retro tabletop / lo-fi jazz groove: Dm9 -> G13 -> Cmaj9 -> A7
  const groove = [
    {
      bass: 146.83, // D3
      chord: [261.63, 329.63, 349.23, 440.0], // Dm9
      melody: [587.33, 523.25, 440.0, 523.25],
    },
    {
      bass: 98.0, // G2
      chord: [246.94, 293.66, 329.63, 392.0], // G13
      melody: [493.88, 440.0, 392.0, 440.0],
    },
    {
      bass: 130.81, // C3
      chord: [246.94, 293.66, 329.63, 392.0], // Cmaj9
      melody: [523.25, 493.88, 392.0, 329.63],
    },
    {
      bass: 110.0, // A2
      chord: [220.0, 277.18, 329.63, 392.0], // A7
      melody: [440.0, 392.0, 329.63, 277.18],
    },
  ];
  let barIndex = 0;

  function initContext() {
    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = isMuted ? 0 : 0.75;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      ctx.resume();
    }
  }

  function playNote(freq, startTime, duration, type, peakGain, filterFreq) {
    if (!ctx || isMuted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFreq, startTime);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  function playBar(bar) {
    if (!ctx || isMuted) return;
    const now = ctx.currentTime;
    const beat = 0.55; // ~109 BPM chill groove

    // Warm chord pad on beat 1 & beat 3
    bar.chord.forEach((f) => {
      playNote(f, now, beat * 2.2, "sine", 0.09, 1000);
      playNote(f, now + beat * 2.5, beat * 1.4, "sine", 0.07, 900);
    });

    // Bouncy retro bassline
    playNote(bar.bass, now, beat * 0.9, "triangle", 0.2, 500);
    playNote(bar.bass * 1.5, now + beat * 1.5, beat * 0.6, "triangle", 0.14, 500);
    playNote(bar.bass, now + beat * 2.5, beat * 0.9, "triangle", 0.18, 500);

    // Gentle pluck melody
    bar.melody.forEach((f, idx) => {
      playNote(f, now + idx * beat, beat * 0.75, "triangle", 0.08, 1400);
    });
  }

  function startMusic() {
    if (isPlaying || isMuted) return;
    initContext();
    isPlaying = true;

    if (useMp3) {
      if (!bgmAudio) {
        bgmAudio = new Audio(BGM_SRC);
        bgmAudio.loop = true;
        bgmAudio.volume = 0.5;
        bgmAudio.addEventListener("error", () => {
          // Fallback ke Web Audio synth jika file MP3 belum ada
          useMp3 = false;
          isPlaying = false;
          startMusic();
        });
      }
      bgmAudio.play().catch(() => {
        // Browser autoplay blocked until user interaction
        isPlaying = false;
      });
      return;
    }

    const barDuration = 2.2; // 4 beats * 0.55s
    playBar(groove[barIndex]);
    barIndex = (barIndex + 1) % groove.length;

    loopTimer = setInterval(() => {
      if (!isMuted && ctx && ctx.state === "running") {
        playBar(groove[barIndex]);
        barIndex = (barIndex + 1) % groove.length;
      }
    }, barDuration * 1000);
  }

  function stopMusic() {
    isPlaying = false;
    if (bgmAudio) {
      bgmAudio.pause();
    }
    if (loopTimer) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
  }

  function playHoverSfx() {
    if (isMuted) return;
    initContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.05);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + 0.07);
  }

  function playClickSfx() {
    if (isMuted) return;
    initContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + 0.13);
  }

  function updateToggleUI(btn) {
    if (!btn) return;
    const icon = btn.querySelector("[data-audio-icon]");
    const label = btn.querySelector("[data-audio-label]");
    if (isMuted) {
      if (icon) icon.textContent = "volume_off";
      if (label) label.textContent = "Musik: Off";
    } else {
      if (icon) icon.textContent = "volume_up";
      if (label) label.textContent = "Musik: On";
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const toggleBtn = document.getElementById("retro-audio-toggle");
    updateToggleUI(toggleBtn);

    if (toggleBtn) {
      toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        isMuted = !isMuted;
        localStorage.setItem("retro_audio_muted", String(isMuted));
        initContext();
        if (masterGain) {
          masterGain.gain.value = isMuted ? 0 : 0.75;
        }
        if (isMuted) {
          stopMusic();
        } else {
          startMusic();
          playClickSfx();
        }
        updateToggleUI(toggleBtn);
      });
    }

    // Auto-start chill music on first user interaction (browser policy)
    const unlockAudio = () => {
      if (!isMuted && !isPlaying) {
        startMusic();
      }
      document.removeEventListener("pointerdown", unlockAudio);
      document.removeEventListener("keydown", unlockAudio);
    };
    document.addEventListener("pointerdown", unlockAudio, { once: true });
    document.addEventListener("keydown", unlockAudio, { once: true });

    // Attach hover & click SFX to ticket buttons & brutal buttons
    document.querySelectorAll(".ticket-btn, .btn-brutal").forEach((el) => {
      el.addEventListener("mouseenter", playHoverSfx);
      el.addEventListener("click", playClickSfx);
    });
  });

  function playDiceRollSfx() {
    if (isMuted) return;
    initContext();
    const now = ctx.currentTime;
    // Retro dice rattle: 5 quick percussive clicks
    for (let i = 0; i < 5; i++) {
      const t = now + i * 0.055;
      playNote(260 + Math.random() * 180, t, 0.045, "square", 0.08, 1200);
    }
  }

  function playWinSfx() {
    if (isMuted) return;
    initContext();
    const now = ctx.currentTime;
    // Bright celebratory arpeggio: C5 -> E5 -> G5 -> C6
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playNote(f, now + idx * 0.09, 0.28, "triangle", 0.2, 2200);
    });
  }

  function playPartialWinSfx() {
    if (isMuted) return;
    initContext();
    const now = ctx.currentTime;
    // Warm 2-note chime: C5 -> G5
    [523.25, 783.99].forEach((f, idx) => {
      playNote(f, now + idx * 0.12, 0.25, "triangle", 0.18, 1800);
    });
  }

  function playLoseSfx() {
    if (isMuted) return;
    initContext();
    const now = ctx.currentTime;
    // Gentle descending retro tone: E4 -> Eb4 -> D4
    [329.63, 311.13, 293.66].forEach((f, idx) => {
      playNote(f, now + idx * 0.14, 0.22, "sawtooth", 0.1, 900);
    });
  }

  function setMuted(muted) {
    isMuted = Boolean(muted);
    localStorage.setItem("retro_audio_muted", String(isMuted));
    initContext();
    if (masterGain) {
      masterGain.gain.value = isMuted ? 0 : 0.75;
    }
    if (isMuted) {
      stopMusic();
    } else {
      startMusic();
    }
    updateToggleUI(document.getElementById("retro-audio-toggle"));
  }

  window.RetroAudio = {
    playHoverSfx,
    playClickSfx,
    playDiceRollSfx,
    playWinSfx,
    playPartialWinSfx,
    playLoseSfx,
    setMuted,
  };
})();
