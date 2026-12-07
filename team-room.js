(() => {
  const panel = document.createElement('details');
  panel.className = 'team-room';
  panel.innerHTML = `
    <summary><span><small>MAIN BARENG DARI PERANGKAT BERBEDA</small><strong>Ruang tim lintas perangkat</strong></span><span class="room-summary-icon">＋</span></summary>
    <div class="room-content">
      <p class="room-explainer">Tanpa akun dan database. Satu perangkat menjadi host; perangkat lain menyambung langsung melalui kode. Buat satu undangan untuk setiap perangkat tamu.</p>
      <p class="room-status" id="room-status" aria-live="polite">Belum tersambung · Skor saat ini hanya tersimpan di perangkat host.</p>
      <div class="room-step"><span class="room-step-number">1</span><div><strong>HOST · Buat undangan</strong><p>Host membuat kode baru untuk tiap perangkat yang bergabung.</p><button class="button button-dark room-action" id="room-create-offer" type="button">Buat kode undangan</button><textarea id="room-offer-code" class="room-code" readonly aria-label="Kode undangan host" placeholder="Kode undangan akan muncul di sini"></textarea><button class="room-copy" data-copy="room-offer-code" type="button">Salin kode undangan</button></div></div>
      <div class="room-step"><span class="room-step-number">2</span><div><strong>TAMU · Gabung ke tim</strong><p>Tempel kode undangan host di perangkat tamu. Salin kode jawaban yang dihasilkan.</p><textarea id="room-guest-offer" class="room-code" aria-label="Tempel kode undangan host" placeholder="Tempel kode undangan dari host"></textarea><button class="button button-outline room-action" id="room-join" type="button">Gabung &amp; buat kode jawaban</button><textarea id="room-guest-answer" class="room-code" readonly aria-label="Kode jawaban tamu" placeholder="Kode jawaban akan muncul di sini"></textarea><button class="room-copy" data-copy="room-guest-answer" type="button">Salin kode jawaban</button></div></div>
      <div class="room-step"><span class="room-step-number">3</span><div><strong>HOST · Selesaikan sambungan</strong><p>Tempel kode jawaban tamu di perangkat host. Ulangi langkah ini untuk tiap perangkat tamu.</p><textarea id="room-host-answer" class="room-code" aria-label="Tempel kode jawaban tamu" placeholder="Tempel kode jawaban dari tamu"></textarea><button class="button button-outline room-action" id="room-accept-answer" type="button">Sambungkan perangkat</button></div></div>
      <p class="room-footnote">Skor, ronde, dan timer disiarkan oleh host setelah tersambung. Buka situs melalui GitHub Pages HTTPS, bukan file lokal. Koneksi berakhir jika halaman ditutup atau dimuat ulang. Jaringan tertentu dapat membatasi koneksi langsung; GitHub Pages tidak menyediakan relay server.</p>
    </div>`;
  const gamePanel = document.querySelector('.game-panel');
  gamePanel?.prepend(panel);
  if (!gamePanel) return;

  const flow = document.createElement('p');
  flow.className = 'game-flow';
  flow.innerHTML = '<span>Wakil baca soal di kursi tim</span><b>→</b><span>Kembali, lalu diskusikan</span><b>→</b><span>Pilih A–D · benar +10</span>';
  document.querySelector('.rules-card h3')?.insertAdjacentElement('afterend', flow);
  const scoringHint = document.createElement('p');
  scoringHint.className = 'score-instruction';
  scoringHint.textContent = 'Setelah tim menjawab: pilih +10 bila benar, atau Lewati bila belum tepat. Satu klik mencatat satu ronde.';
  document.querySelector('.scoreboard-title')?.insertAdjacentElement('afterend', scoringHint);

  const $ = id => document.getElementById(id);
  const status = $('room-status');
  const peers = new Set();
  let pendingHostPeer = null;
  let isGuest = false;

  function encode(value) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(value)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }
  function decode(value) {
    const base64 = value.trim().replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(base64 + '='.repeat((4 - base64.length % 4) % 4)))));
  }
  function waitForIce(peer) {
    if (peer.iceGatheringState === 'complete') return Promise.resolve();
    return new Promise(resolve => {
      const timeout = setTimeout(resolve, 25000);
      peer.addEventListener('icegatheringstatechange', () => {
        if (peer.iceGatheringState === 'complete') { clearTimeout(timeout); resolve(); }
      }, { once: false });
    });
  }
  function makePeer() {
    return new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] });
  }
  function showStatus(message) { status.textContent = message; }
  function snapshot() {
    return { type: 'state', a: { score: Number($('team-a-score').textContent), rounds: Number.parseInt($('round-a-label').textContent, 10) || 0 }, b: { score: Number($('team-b-score').textContent), rounds: Number.parseInt($('round-b-label').textContent, 10) || 0 }, time: Number($('timer-display').textContent.split(':')[0]) * 60 + Number($('timer-display').textContent.split(':')[1]), running: window.getTimerRunning?.() || false, ended: window.getGameEnded?.() || false, result: $('game-result').textContent, quiz: window.getArenaState?.() || null };
  }
  function sendToAll(message) {
    const payload = JSON.stringify(message);
    peers.forEach(peer => { if (peer.readyState === 'open') peer.send(payload); });
  }
  window.publishTeamState = () => {
    if (!isGuest) sendToAll(snapshot());
  };
  function applyState(data) {
    if (!data || data.type !== 'state') return;
    ['a', 'b'].forEach(team => {
      if (!data[team]) return;
      document.getElementById(`team-${team}-score`).textContent = String(data[team].score).padStart(2, '0');
      document.getElementById(`round-${team}-label`).textContent = `${data[team].rounds} / 5 ronde`;
      document.querySelectorAll(`[data-team="${team}"]`).forEach(button => { button.disabled = data[team].rounds >= 5 || data.ended; });
    });
    const seconds = Math.max(0, data.time || 0);
    $('timer-display').textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    $('timer-progress').style.width = `${(seconds / 180) * 100}%`;
    $('timer-start').innerHTML = data.running ? 'Jeda <span>Ⅱ</span>' : 'Lanjutkan <span>▶</span>';
    $('timer-start').disabled = Boolean(data.ended);
    $('game-result').textContent = data.result || '';
    document.body.classList.toggle('room-client', isGuest);
    window.remoteArenaTimerRunning = Boolean(data.running);
    window.remoteArenaGameEnded = Boolean(data.ended);
    window.receiveArenaState?.(data.quiz);
  }
  function setUpHostChannel(channel, peer) {
    peers.add(channel);
    channel.addEventListener('open', () => {
      showStatus(`${peers.size} perangkat tamu tersambung · skor dan timer tersinkron.`);
      channel.send(JSON.stringify(snapshot()));
    });
    channel.addEventListener('close', () => { peers.delete(channel); showStatus(`${peers.size} perangkat tamu tersambung.`); });
    channel.addEventListener('message', event => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'score-request' && ['a', 'b'].includes(data.team)) {
          const selector = `[data-team="${data.team}"][data-correct="${data.correct ? 'true' : 'false'}"]`;
          document.querySelector(selector)?.click();
        }
        if (data.type === 'timer-request' && ['toggle', 'reset'].includes(data.action)) $(data.action === 'reset' ? 'timer-reset' : 'timer-start').click();
        if (data.type === 'arena-answer') window.acceptArenaAnswer?.(data.team, data.round, data.choice);
        if (data.type === 'arena-next') window.advanceArenaRound?.();
      } catch { /* Ignore malformed messages from a disconnected peer. */ }
    });
    peer.addEventListener('connectionstatechange', () => {
      if (peer.connectionState === 'failed') showStatus('Koneksi gagal. Coba buat undangan baru atau gunakan jaringan lain.');
    });
  }

  $('room-create-offer').addEventListener('click', async () => {
    try {
      if (!window.RTCPeerConnection) throw new Error('WebRTC tidak tersedia di browser ini.');
      if (pendingHostPeer) pendingHostPeer.close();
      const peer = makePeer();
      pendingHostPeer = peer;
      const channel = peer.createDataChannel('ruang-belajar-score');
      setUpHostChannel(channel, peer);
      await peer.setLocalDescription(await peer.createOffer());
      showStatus('Menyiapkan kode undangan…');
      await waitForIce(peer);
      $('room-offer-code').value = encode(peer.localDescription);
      showStatus('Kode undangan siap. Salin dan kirim ke perangkat tamu.');
    } catch (error) { showStatus(error.message || 'Undangan gagal dibuat.'); }
  });

  $('room-join').addEventListener('click', async () => {
    try {
      const offer = decode($('room-guest-offer').value);
      const peer = makePeer();
      isGuest = true;
      peer.addEventListener('datachannel', event => {
        const channel = event.channel;
        peers.add(channel);
        channel.addEventListener('open', () => { document.body.classList.add('room-client'); showStatus('Terhubung ke host · skor dan timer tersinkron.'); });
        channel.addEventListener('close', () => { peers.delete(channel); document.body.classList.remove('room-client'); showStatus('Sambungan ke host terputus.'); });
        channel.addEventListener('message', message => { try { applyState(JSON.parse(message.data)); } catch { /* Ignore incomplete state. */ } });
      });
      await peer.setRemoteDescription(offer);
      await peer.setLocalDescription(await peer.createAnswer());
      showStatus('Menyiapkan kode jawaban…');
      await waitForIce(peer);
      $('room-guest-answer').value = encode(peer.localDescription);
      showStatus('Kode jawaban siap. Kirim kembali ke host untuk menyelesaikan sambungan.');
    } catch (error) { showStatus(error.message || 'Kode undangan tidak valid.'); }
  });

  $('room-accept-answer').addEventListener('click', async () => {
    try {
      if (!pendingHostPeer) throw new Error('Buat kode undangan host terlebih dahulu.');
      const peer = pendingHostPeer;
      await peer.setRemoteDescription(decode($('room-host-answer').value));
      showStatus('Jawaban diterima. Menunggu perangkat tersambung…');
      peer.addEventListener('connectionstatechange', () => {
        if (peer.connectionState === 'connected') showStatus(`${peers.size} perangkat tamu tersambung · skor dan timer tersinkron.`);
        if (peer.connectionState === 'failed') showStatus('Koneksi gagal. Jaringan ini mungkin tidak mengizinkan koneksi langsung.');
      });
      pendingHostPeer = null;
    } catch (error) { showStatus(error.message || 'Kode jawaban tidak valid.'); }
  });

  panel.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const field = $(button.dataset.copy);
    if (!field.value) { showStatus('Buat kode terlebih dahulu, lalu salin.'); return; }
    try {
      await navigator.clipboard.writeText(field.value);
      showStatus('Kode tersalin. Kirim melalui pesan atau tampilkan sebagai teks ke perangkat lain.');
    } catch {
      field.focus(); field.select(); document.execCommand('copy');
      showStatus('Kode dipilih. Salin lalu kirim ke perangkat lain.');
    }
  });

  document.addEventListener('click', event => {
    if (!isGuest || !document.body.classList.contains('room-client')) return;
    const arenaChoice = event.target.closest('[data-arena-team][data-arena-choice]');
    if (arenaChoice) {
      event.preventDefault(); event.stopImmediatePropagation();
      const channel = [...peers].find(item => item.readyState === 'open');
      const request = { type: 'arena-answer', team: arenaChoice.dataset.arenaTeam, round: Number(arenaChoice.dataset.arenaRound), choice: Number(arenaChoice.dataset.arenaChoice) };
      channel?.send(JSON.stringify(request));
      window.markArenaPending?.(request.team, request.round, request.choice);
      return;
    }
    if (event.target.closest('#arena-next-round')) {
      event.preventDefault(); event.stopImmediatePropagation();
      [...peers].find(item => item.readyState === 'open')?.send(JSON.stringify({ type: 'arena-next' }));
      return;
    }
    const scoreButton = event.target.closest('.score-actions button');
    if (scoreButton) {
      event.preventDefault(); event.stopImmediatePropagation();
      const channel = [...peers].find(item => item.readyState === 'open');
      channel?.send(JSON.stringify({ type: 'score-request', team: scoreButton.dataset.team, correct: scoreButton.dataset.correct === 'true' }));
      return;
    }
    if (event.target.closest('#score-reset')) { event.preventDefault(); event.stopImmediatePropagation(); }
    const timerButton = event.target.closest('#timer-start, #timer-reset');
    if (timerButton) {
      event.preventDefault(); event.stopImmediatePropagation();
      const channel = [...peers].find(item => item.readyState === 'open');
      channel?.send(JSON.stringify({ type: 'timer-request', action: timerButton.id === 'timer-reset' ? 'reset' : 'toggle' }));
    }
  }, true);
})();
