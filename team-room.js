(() => {
  const $ = id => document.getElementById(id);
  const gamePanel = document.querySelector('.game-panel');
  if (!gamePanel) return;

  const panel = document.createElement('details');
  panel.className = 'team-room';
  panel.innerHTML = `
    <summary><span><small>PLAY ON ANY DEVICE · MAIN DARI PERANGKAT APA PUN</small><strong>Team room · Ruang tim</strong></span><span class="room-summary-icon">＋</span></summary>
    <div class="room-content">
      <p class="room-explainer">The host creates a room and shares each team link. Guests open their link and tap Join.<br><span class="translation">Host membuat ruang dan membagikan tautan untuk tiap tim. Tamu membuka tautannya lalu menekan Gabung.</span></p>
      <p class="room-status" id="room-status" aria-live="polite">No room yet. Create one to begin. · Belum ada ruang. Buat ruang untuk mulai.</p>
      <section class="room-host-card" aria-labelledby="room-host-title">
        <div class="room-card-heading"><span class="room-role-icon">★</span><div><strong id="room-host-title">Host the game · Jadi host</strong><small>Control the timer and rounds. · Atur timer dan ronde.</small></div></div>
        <button class="button button-dark room-action" id="room-create" type="button">Create a game room · Buat ruang</button>
        <div id="room-host-invites" class="room-host-invites" hidden>
          <div class="room-code-badge"><span>ROOM CODE · KODE RUANG</span><strong id="room-id-display"></strong></div>
          <p class="room-share-hint">Choose a team and share its link. · Pilih tim, lalu bagikan tautannya.</p>
          <div class="room-share-buttons">
            <button type="button" class="room-share room-share-a" data-share-team="a">Share Team A link · Bagikan link Tim A <span>↗</span></button>
            <button type="button" class="room-share room-share-b" data-share-team="b">Share Team B link · Bagikan link Tim B <span>↗</span></button>
          </div>
          <p class="room-connected-count" id="room-connected-count">No guests connected yet. · Belum ada tamu tersambung.</p>
        </div>
      </section>
      <section class="room-guest-card" aria-labelledby="room-guest-title">
        <div class="room-card-heading"><span class="room-role-icon room-role-guest">↘</span><div><strong id="room-guest-title">Join as a guest · Gabung sebagai tamu</strong><small>Open the host link, then join the game. · Buka link host untuk bergabung.</small></div></div>
        <div id="room-link-invite" class="room-link-invite" hidden></div>
        <div id="room-manual-join" class="room-manual-join">
          <label for="room-id-input">Host room code · Kode ruang host</label>
          <input id="room-id-input" class="room-id-input" type="text" maxlength="11" autocomplete="off" autocapitalize="characters" placeholder="Contoh: RB-7K2M9P4Q">
          <label for="room-team-select">Choose a team · Pilih tim</label>
          <select id="room-team-select" class="room-id-input"><option value="a">Team A · Tim A</option><option value="b">Team B · Tim B</option></select>
        </div>
        <button class="button button-outline room-action" id="room-join" type="button">Join game · Gabung</button>
      </section>
      <p class="room-footnote">Scores and answers sync directly between devices. The free connection service does not store scores or accounts. Keep the host page open.<br><span class="translation">Skor dan jawaban tersinkron langsung antarperangkat. Layanan sambungan gratis tidak menyimpan skor atau akun. Halaman host harus tetap terbuka.</span></p>
    </div>`;
  gamePanel.prepend(panel);

  const flow = document.createElement('p');
  flow.className = 'game-flow';
  flow.innerHTML = '<span>Wakil baca soal di kursi tim</span><b>→</b><span>Kembali, lalu diskusikan</span><b>→</b><span>Pilih A–D · benar +10</span>';
  document.querySelector('.rules-card h3')?.insertAdjacentElement('afterend', flow);
  const scoringHint = document.createElement('p');
  scoringHint.className = 'score-instruction';
  scoringHint.textContent = 'After each answer, award +10 for correct answers or choose Skip. Each click records one round. · Setelah menjawab, pilih +10 jika benar atau Lewati. Satu klik mencatat satu ronde.';
  document.querySelector('.scoreboard-title')?.insertAdjacentElement('afterend', scoringHint);

  const status = $('room-status');
  const peers = new Set();
  let hostPeer = null;
  let guestPeer = null;
  let roomId = '';
  let isGuest = false;
  let guestTeam = '';

  function showStatus(message) { status.textContent = message; }
  function safeRoomId(value) { return /^RB-[A-HJ-NP-Z2-9]{8}$/i.test(value || ''); }
  function makeRoomId() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = crypto.getRandomValues(new Uint8Array(8));
    return `RB-${[...bytes].map(byte => alphabet[byte % alphabet.length]).join('')}`;
  }
  function makeInviteUrl(team) {
    const invite = new URL(location.href);
    invite.searchParams.set('room', roomId);
    invite.searchParams.set('team', team);
    invite.hash = 'game';
    return invite.href;
  }
  function openGuestLink() {
    const params = new URLSearchParams(location.search);
    const linkedRoom = (params.get('room') || '').toUpperCase();
    const linkedTeam = (params.get('team') || '').toLowerCase();
    if (!safeRoomId(linkedRoom) || !['a', 'b'].includes(linkedTeam)) return;
    $('room-id-input').value = linkedRoom;
    $('room-team-select').value = linkedTeam;
    $('room-manual-join').hidden = true;
    $('room-link-invite').hidden = false;
    $('room-link-invite').textContent = `Kamu diundang ke Tim ${linkedTeam.toUpperCase()}`;
    $('room-join').textContent = `Gabung Tim ${linkedTeam.toUpperCase()}`;
    panel.classList.add('is-guest-invite');
    panel.open = true;
    showStatus('Link undangan siap. Tekan tombol gabung di bawah.');
  }
  function peerOptions() {
    return { debug: 0, config: { iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' }
    ] } };
  }
  function parseMessage(value) {
    if (typeof value === 'string') return JSON.parse(value);
    return value;
  }
  function snapshot() {
    const timeParts = $('timer-display').textContent.split(':').map(Number);
    return {
      type: 'state',
      a: { score: Number($('team-a-score').textContent), rounds: Number.parseInt($('round-a-label').textContent, 10) || 0 },
      b: { score: Number($('team-b-score').textContent), rounds: Number.parseInt($('round-b-label').textContent, 10) || 0 },
      time: (timeParts[0] || 0) * 60 + (timeParts[1] || 0),
      running: window.getTimerRunning?.() || false,
      ended: window.getGameEnded?.() || false,
      result: $('game-result').textContent,
      quiz: window.getArenaState?.() || null
    };
  }
  function sendToGuests(message) {
    const payload = JSON.stringify(message);
    peers.forEach(connection => { if (connection.open) connection.send(payload); });
  }
  window.publishTeamState = () => { if (!isGuest) sendToGuests(snapshot()); };

  function applyState(data) {
    if (!data || data.type !== 'state') return;
    ['a', 'b'].forEach(team => {
      if (!data[team]) return;
      $(`team-${team}-score`).textContent = String(data[team].score).padStart(2, '0');
      $(`round-${team}-label`).textContent = `${data[team].rounds} / 5 ronde`;
      document.querySelectorAll(`[data-team="${team}"]`).forEach(button => { button.disabled = data[team].rounds >= 5 || data.ended; });
    });
    const seconds = Math.max(0, data.time || 0);
    $('timer-display').textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    $('timer-progress').style.width = `${(seconds / 180) * 100}%`;
    $('timer-start').innerHTML = isGuest
      ? data.running ? 'Jeda game <span>Ⅱ</span>' : 'Mulai bareng <span>▶</span>'
      : data.running ? 'Jeda <span>Ⅱ</span>' : 'Lanjutkan <span>▶</span>';
    $('timer-start').disabled = Boolean(data.ended);
    $('game-result').textContent = data.result || '';
    document.body.classList.toggle('room-client', isGuest);
    document.body.classList.toggle('room-team-a', guestTeam === 'a');
    document.body.classList.toggle('room-team-b', guestTeam === 'b');
    window.remoteArenaTimerRunning = Boolean(data.running);
    window.remoteArenaGameEnded = Boolean(data.ended);
    const notice = $('arena-room-notice');
    if (isGuest && notice) {
      notice.hidden = false;
      notice.textContent = data.running
        ? `Kamu terhubung sebagai tamu Tim ${guestTeam.toUpperCase()}. Pilih jawaban pada kartu timmu; host mengatur waktu dan ronde.`
        : `Kamu terhubung sebagai tamu Tim ${guestTeam.toUpperCase()}. Timer belum berjalan—tekan “Mulai bareng” untuk memulai di semua perangkat.`;
    }
    window.receiveArenaState?.(data.quiz);
  }
  function updateConnectedCount() {
    const open = [...peers].filter(connection => connection.open);
    const aCount = open.filter(connection => connection.metadata?.team === 'a').length;
    const bCount = open.filter(connection => connection.metadata?.team === 'b').length;
    $('room-connected-count').textContent = `Tim A: ${aCount} tersambung · Tim B: ${bCount} tersambung`;
    showStatus(open.length ? `${open.length} perangkat tersambung · permainan tersinkron.` : 'Ruang siap. Bagikan link ke pemain.');
  }
  function handleGuestRequest(connection, data) {
    const assignedTeam = connection.metadata?.team;
    if (!data || !['a', 'b'].includes(assignedTeam)) return;
    if (data.type === 'score-request' && data.team === assignedTeam && ['a', 'b'].includes(data.team)) {
      document.querySelector(`[data-team="${assignedTeam}"][data-correct="${data.correct ? 'true' : 'false'}"]`)?.click();
    }
    if (data.type === 'timer-request' && ['toggle', 'reset'].includes(data.action)) $(data.action === 'reset' ? 'timer-reset' : 'timer-start').click();
    if (data.type === 'arena-answer' && data.team === assignedTeam) window.acceptArenaAnswer?.(data.team, data.round, data.choice);
    if (data.type === 'arena-next' && assignedTeam === 'a') window.advanceArenaRound?.();
  }
  function attachHostConnection(connection) {
    if (!['a', 'b'].includes(connection.metadata?.team)) { connection.close(); return; }
    peers.add(connection);
    connection.on('open', () => {
      connection.send(JSON.stringify(snapshot()));
      updateConnectedCount();
    });
    connection.on('data', message => {
      try { handleGuestRequest(connection, parseMessage(message)); }
      catch { showStatus('Pesan game tidak terbaca. Sambungkan ulang perangkat.'); }
    });
    connection.on('close', () => { peers.delete(connection); updateConnectedCount(); });
    connection.on('error', () => showStatus('Sambungan tamu terputus. Coba buka link undangan lagi.'));
  }
  async function shareTeamLink(team) {
    if (!hostPeer || !roomId) { showStatus('Buat ruang dulu sebelum membagikan link.'); return; }
    const url = makeInviteUrl(team);
    const teamLabel = `Tim ${team.toUpperCase()}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Gabung Game Ruang Belajar', text: `Undangan ${teamLabel} · Kode ${roomId}`, url });
        showStatus(`Link ${teamLabel} sudah dibagikan.`);
        return;
      } catch (error) { if (error.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      showStatus(`Link ${teamLabel} tersalin. Tempel ke WhatsApp untuk dibagikan.`);
    } catch {
      window.prompt(`Salin link ${teamLabel} ini:`, url);
      showStatus(`Salin link ${teamLabel}, lalu kirim ke tamu.`);
    }
  }

  $('room-create').addEventListener('click', () => {
    if (!window.Peer) { showStatus('Layanan sambungan belum termuat. Muat ulang halaman dan coba lagi.'); return; }
    if (hostPeer && !hostPeer.destroyed) { showStatus(`Ruang ${roomId} masih aktif. Bagikan link Tim A atau Tim B.`); return; }
    roomId = makeRoomId();
    showStatus('Membuka ruang permainan…');
    const peer = new Peer(roomId, peerOptions());
    hostPeer = peer;
    peer.on('open', activeId => {
      roomId = activeId.toUpperCase();
      $('room-id-display').textContent = roomId;
      $('room-host-invites').hidden = false;
      $('room-create').textContent = 'Ruang siap ✓';
      $('room-create').disabled = true;
      showStatus('Ruang siap. Bagikan link Tim A dan Tim B kepada pemain.');
    });
    peer.on('connection', attachHostConnection);
    peer.on('error', error => {
      if (error.type === 'unavailable-id') {
        roomId = makeRoomId();
        peer.destroy();
        hostPeer = null;
        $('room-create').click();
      } else showStatus('Ruang belum terbuka. Periksa internet, lalu muat ulang halaman.');
    });
    peer.on('disconnected', () => showStatus('Sambungan ruang terputus. Coba muat ulang halaman.'));
  });

  $('room-join').addEventListener('click', () => {
    if (!window.Peer) { showStatus('Layanan sambungan belum termuat. Muat ulang halaman dan coba lagi.'); return; }
    const targetId = $('room-id-input').value.trim().toUpperCase();
    const team = $('room-team-select').value;
    if (!safeRoomId(targetId)) { showStatus('Kode ruang belum benar. Buka link undangan host atau periksa kodenya.'); $('room-id-input').focus(); return; }
    if (guestPeer && !guestPeer.destroyed) guestPeer.destroy();
    isGuest = true;
    guestTeam = team;
    $('room-join').disabled = true;
    showStatus(`Mencari ruang ${targetId}…`);
    const peer = new Peer(undefined, peerOptions());
    guestPeer = peer;
    peer.on('open', () => {
      const connection = peer.connect(targetId, { reliable: true, metadata: { team } });
      peers.add(connection);
      connection.on('open', () => {
        document.body.classList.add('room-client', `room-team-${team}`);
        $('room-join').textContent = `Terhubung · Tim ${team.toUpperCase()}`;
        showStatus(`Berhasil masuk sebagai Tim ${team.toUpperCase()}!`);
      });
      connection.on('data', message => {
        try { applyState(parseMessage(message)); }
        catch { showStatus('Data game tidak terbaca. Minta host kirim ulang link.'); }
      });
      connection.on('close', () => {
        peers.delete(connection);
        document.body.classList.remove('room-client', 'room-team-a', 'room-team-b');
        const notice = $('arena-room-notice');
        if (notice) { notice.hidden = false; notice.textContent = 'Koneksi ke host terputus. Buka ulang link undangan untuk bergabung kembali.'; }
        $('room-join').disabled = false;
        $('room-join').textContent = 'Gabung ke permainan';
        showStatus('Koneksi ditutup. Buka lagi link undangan untuk bergabung.');
      });
      connection.on('error', () => {
        $('room-join').disabled = false;
        showStatus('Tidak bisa tersambung. Pastikan host masih membuka game dan cobalah lagi.');
      });
    });
    peer.on('error', error => {
      $('room-join').disabled = false;
      if (error.type === 'peer-unavailable') showStatus('Ruang host tidak ditemukan. Minta host buat ruang baru dan kirim link lagi.');
      else showStatus('Koneksi gagal. Pastikan internet aktif pada kedua perangkat.');
    });
  });

  panel.addEventListener('click', event => {
    const shareButton = event.target.closest('[data-share-team]');
    if (shareButton) shareTeamLink(shareButton.dataset.shareTeam);
  });

  document.addEventListener('click', event => {
    if (!isGuest || !document.body.classList.contains('room-client')) return;
    const gameControl = event.target.closest('[data-arena-team][data-arena-choice], #arena-next-round, .score-actions button, #score-reset, #timer-start, #timer-reset');
    if (!gameControl) return;
    const channel = [...peers].find(connection => connection.open);
    if (!channel) {
      event.preventDefault(); event.stopImmediatePropagation();
      showStatus('Koneksi ke host terputus. Buka ulang link undangan untuk bergabung kembali.');
      const notice = $('arena-room-notice');
      if (notice) { notice.hidden = false; notice.textContent = 'Koneksi terputus; game tidak bisa mengirim jawaban. Buka ulang link undangan.'; }
      return;
    }
    const arenaChoice = event.target.closest('[data-arena-team][data-arena-choice]');
    if (arenaChoice) {
      event.preventDefault(); event.stopImmediatePropagation();
      if (arenaChoice.dataset.arenaTeam !== guestTeam) return;
      const request = { type: 'arena-answer', team: guestTeam, round: Number(arenaChoice.dataset.arenaRound), choice: Number(arenaChoice.dataset.arenaChoice) };
      channel.send(JSON.stringify(request));
      window.markArenaPending?.(request.team, request.round, request.choice);
      return;
    }
    if (event.target.closest('#arena-next-round')) {
      event.preventDefault(); event.stopImmediatePropagation();
      if (guestTeam === 'a') channel.send(JSON.stringify({ type: 'arena-next' }));
      return;
    }
    const scoreButton = event.target.closest('.score-actions button');
    if (scoreButton) {
      event.preventDefault(); event.stopImmediatePropagation();
      if (scoreButton.dataset.team === guestTeam) channel.send(JSON.stringify({ type: 'score-request', team: guestTeam, correct: scoreButton.dataset.correct === 'true' }));
      return;
    }
    if (event.target.closest('#score-reset')) { event.preventDefault(); event.stopImmediatePropagation(); return; }
    const timerButton = event.target.closest('#timer-start, #timer-reset');
    if (timerButton) {
      event.preventDefault(); event.stopImmediatePropagation();
      channel.send(JSON.stringify({ type: 'timer-request', action: timerButton.id === 'timer-reset' ? 'reset' : 'toggle' }));
    }
  }, true);

  openGuestLink();
})();
