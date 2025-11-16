/* Stopwatch logic using performance.now + requestAnimationFrame for accuracy */

document.addEventListener('DOMContentLoaded', () => {
  // UI elements
  const display = document.getElementById('display');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const lapBtn = document.getElementById('lapBtn');
  const resetBtn = document.getElementById('resetBtn');
  const lapList = document.getElementById('lapList');
  const clearLaps = document.getElementById('clearLaps');
  const exportLaps = document.getElementById('exportLaps');

  // Stopwatch state
  let running = false;
  let startTime = 0;      // value of performance.now() when started
  let elapsed = 0;        // elapsed ms accumulated while paused
  let rafId = null;
  const laps = [];        // array of { idx, lapMs, totalMs }

  // Format ms -> HH:MM:SS.mmm
  function formatTime(ms) {
    const totalMs = Math.max(0, Math.floor(ms));
    const hours = Math.floor(totalMs / 3600000);
    const mins = Math.floor((totalMs % 3600000) / 60000);
    const secs = Math.floor((totalMs % 60000) / 1000);
    const msecs = totalMs % 1000;
    const hh = String(hours).padStart(2,'0');
    const mm = String(mins).padStart(2,'0');
    const ss = String(secs).padStart(2,'0');
    const mmm = String(msecs).padStart(3,'0');
    return `${hh}:${mm}:${ss}.${mmm}`;
  }

  // Render display
  function render(nowMs) {
    const current = running ? (elapsed + (nowMs - startTime)) : elapsed;
    display.textContent = formatTime(current);
  }

  // rAF loop
  function tick() {
    rafId = requestAnimationFrame((t) => {
      render(t);
      tick();
    });
  }

  // Start
  function start() {
    if (running) return;
    startTime = performance.now();
    running = true;
    startBtn.setAttribute('aria-pressed','true');
    pauseBtn.disabled = false;
    lapBtn.disabled = false;
    resetBtn.disabled = false;
    // start raf
    if (!rafId) tick();
  }

  // Pause
  function pause() {
    if (!running) return;
    const now = performance.now();
    elapsed += (now - startTime);
    running = false;
    startBtn.setAttribute('aria-pressed','false');
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }

  // Reset
  function reset() {
    running = false;
    elapsed = 0;
    startTime = 0;
    display.textContent = formatTime(0);
    lapBtn.disabled = true;
    pauseBtn.disabled = true;
    resetBtn.disabled = true;
    startBtn.setAttribute('aria-pressed','false');
    laps.length = 0;
    renderLapList();
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }

  // Record Lap
  function recordLap() {
    const nowTotal = running ? (elapsed + (performance.now() - startTime)) : elapsed;
    const lastTotal = laps.length ? laps[laps.length - 1].totalMs : 0;
    const lapMs = nowTotal - lastTotal;
    const lapIdx = laps.length + 1;
    const lapObj = { idx: lapIdx, lapMs: Math.round(lapMs), totalMs: Math.round(nowTotal) };
    laps.unshift(lapObj); // newest on top
    renderLapList();
  }

  // Render lap list
  function renderLapList() {
    lapList.innerHTML = '';
    if (!laps.length) {
      lapList.innerHTML = '<li style="color:rgba(191,198,214,0.6)">No laps yet</li>';
      return;
    }
    laps.forEach(l => {
      const li = document.createElement('li');
      const left = document.createElement('div');
      left.className = 'left';
      const idx = document.createElement('span');
      idx.className = 'lap-index';
      idx.textContent = `Lap ${l.idx}`;
      const time = document.createElement('span');
      time.className = 'lap-time';
      time.textContent = formatTime(l.lapMs);
      left.appendChild(idx);
      left.appendChild(time);

      const right = document.createElement('div');
      right.className = 'right';
      right.textContent = formatTime(l.totalMs);

      li.appendChild(left);
      li.appendChild(right);
      lapList.appendChild(li);
    });
  }

  // Clear laps
  function clearAllLaps() {
    laps.length = 0;
    renderLapList();
  }

  // Export CSV
  function exportCSV() {
    if (!laps.length) return alert('No laps to export');
    const header = 'Lap Number,Lap Time (ms),Lap Time (HH:MM:SS.mmm),Total Time (ms),Total Time (HH:MM:SS.mmm)\n';
    const rows = laps.slice().reverse().map(l => {
      return `${l.idx},${l.lapMs},${formatTime(l.lapMs)},${l.totalMs},${formatTime(l.totalMs)}`;
    }).join('\n');
    const csv = header + rows;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sct_task02_laps.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // Hook up buttons
  startBtn.addEventListener('click', () => {
    if (!running) start(); else pause(); // toggle
    // Update start button label
    startBtn.textContent = running ? 'Running' : 'Start';
  });
  pauseBtn.addEventListener('click', () => {
    pause();
    startBtn.textContent = 'Start';
  });
  resetBtn.addEventListener('click', () => {
    if (running) {
      // if running and user clicks reset, pause first
      pause();
    }
    reset();
    startBtn.textContent = 'Start';
  });
  lapBtn.addEventListener('click', () => recordLap());
  clearLaps.addEventListener('click', clearAllLaps);
  exportLaps.addEventListener('click', exportCSV);

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (!running) start(); else pause();
      startBtn.textContent = running ? 'Running' : 'Start';
    } else if (e.key.toLowerCase() === 'l') {
      if (!lapBtn.disabled) recordLap();
    } else if (e.key.toLowerCase() === 'r') {
      reset();
      startBtn.textContent = 'Start';
    }
  });

  // Initialize
  reset();
  render(0);
});
