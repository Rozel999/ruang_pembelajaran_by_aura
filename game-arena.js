(() => {
  const oldLayout = document.querySelector('#game .game-layout');
  if (!oldLayout) return;
  const rules = oldLayout.querySelector('.rules-card');
  const legacyPanel = oldLayout.querySelector('.game-panel');
  const room = legacyPanel.querySelector('.team-room');
  const timer = legacyPanel.querySelector('.timer-card');
  const scoreboard = legacyPanel.querySelector('.scoreboard-card');

  const arena = document.createElement('div');
  arena.className = 'arena-shell';
  arena.innerHTML = `
    <header class="arena-hero">
      <div class="arena-hero-copy"><span class="arena-overline"><i></i> QUIZ ESTAFET · LIVE ARENA</span><h3>Siap adu cepat?</h3><p>Dua tim, dua soal berbeda, satu ronde pada satu waktu. Diskusikan dulu, lalu kunci jawabanmu.</p></div>
      <div class="arena-hero-actions"><div class="arena-live-pill"><span class="live-dot"></span><span id="arena-live-label">SIAP BERMAIN</span></div><div class="arena-room-slot"></div></div>
      <div class="arena-hero-mark" aria-hidden="true">✳</div>
    </header>
    <div class="arena-progress-row"><div><span id="arena-round-label">RONDE 01</span><strong id="arena-round-caption">Lima ronde menuju kemenangan</strong></div><div class="arena-round-track" id="arena-round-track" aria-label="Progres ronde"></div><div class="arena-clock-mini"><span>WAKTU BERMAIN</span></div></div>
    <div class="arena-room-notice" id="arena-room-notice" role="status" aria-live="polite" hidden></div>
    <div class="arena-workspace"><div class="arena-questions" id="arena-questions"></div><aside class="arena-sidebar" id="arena-sidebar"></aside></div>
    <div class="arena-round-actions"><p id="arena-round-feedback" aria-live="polite">Mulai timer untuk membuka jawaban.</p><button id="arena-next-round" class="button button-dark" type="button" hidden>Ronde berikutnya <span>→</span></button></div>
    <details class="arena-rules"><summary><span>Petunjuk permainan</span><small>Lihat aturan dan cara menentukan pemenang</small><b>＋</b></summary><div class="arena-rules-inner"></div></details>
    <div class="arena-celebration" id="arena-celebration" aria-live="polite" hidden></div>`;

  const sidebar = arena.querySelector('#arena-sidebar');
  if (room) arena.querySelector('.arena-room-slot').append(room);
  const timerSlot = arena.querySelector('.arena-clock-mini');
  if (timer) timerSlot.append(timer);
  if (scoreboard) sidebar.append(scoreboard);
  arena.querySelector('.arena-rules-inner').append(rules);
  oldLayout.replaceWith(arena);

  const questionSets = {
    a: [
      { q: 'Organ manakah yang menghasilkan sel sperma?', en: 'Which organ produces sperm cells?', o: ['Epididimis', 'Testis', 'Uretra', 'Vas deferens'], c: 1 },
      { q: 'Di manakah sel sperma mengalami pematangan?', en: 'Where do sperm cells mature?', o: ['Testis', 'Skrotum', 'Epididimis', 'Kelenjar prostat'], c: 2 },
      { q: 'Saluran apa yang membawa sperma dari epididimis menuju uretra?', en: 'Which duct carries sperm from the epididymis to the urethra?', o: ['Vas deferens', 'Uretra', 'Vesikula seminalis', 'Serviks'], c: 0 },
      { q: 'Organ manakah yang menambahkan cairan pelindung ke dalam semen?', en: 'Which organ adds protective fluid to semen?', o: ['Skrotum', 'Kandung kemih', 'Kelenjar prostat', 'Penis'], c: 2 },
      { q: 'Kantung yang melindungi testis dan membantu mengatur suhunya disebut…', en: 'The sac that protects the testes and helps regulate their temperature is the…', o: ['Uretra', 'Skrotum', 'Epididimis', 'Vas deferens'], c: 1 }
    ],
    b: [
      { q: 'Organ manakah yang menghasilkan sel telur?', en: 'Which organ produces egg cells?', o: ['Uterus', 'Vagina', 'Ovarium', 'Serviks'], c: 2 },
      { q: 'Di manakah pembuahan biasanya terjadi?', en: 'Where does fertilization usually occur?', o: ['Ovarium', 'Tuba falopi', 'Uterus', 'Vagina'], c: 1 },
      { q: 'Apa fungsi utama uterus (rahim)?', en: 'What is the main function of the uterus?', o: ['Menghasilkan sperma', 'Mematangkan sel telur', 'Mendukung perkembangan embrio dan janin', 'Mengangkut sperma'], c: 2 },
      { q: 'Serviks menghubungkan uterus dengan…', en: 'The cervix connects the uterus to the…', o: ['Ovarium', 'Tuba falopi', 'Vagina', 'Kandung kemih'], c: 2 },
      { q: 'Saluran yang menghubungkan serviks dengan bagian luar tubuh adalah…', en: 'The canal connecting the cervix to the outside of the body is the…', o: ['Uretra', 'Vagina', 'Tuba falopi', 'Endometrium'], c: 1 }
    ]
  };
  const letter = ['A', 'B', 'C', 'D'];
  const game = { round: 0, submitted: { a: false, b: false }, answers: { a: null, b: null }, correct: { a: false, b: false }, revealed: false, over: false, pending: { a: null, b: null }, finishAt: { a: null, b: null } };
  const questions = arena.querySelector('#arena-questions');
  const progress = arena.querySelector('#arena-round-track');
  const timerIsRunning = () => document.body.classList.contains('room-client') ? Boolean(window.remoteArenaTimerRunning) : Boolean(window.getTimerRunning?.());

  function makeQuestionCard(team) {
    const item = questionSets[team][game.round];
    const card = document.createElement('article');
    card.className = `arena-question-card team-${team}`;
    const header = document.createElement('div'); header.className = 'arena-team-heading';
    header.innerHTML = `<span class="arena-team-badge">${team.toUpperCase()}</span><span class="arena-team-name">TEAM ${team.toUpperCase()}</span><span class="arena-answer-status" data-status="${team}"></span>`;
    const q = document.createElement('h4'); q.textContent = item.q;
    const en = document.createElement('p'); en.className = 'arena-question-en'; en.textContent = item.en;
    const options = document.createElement('div'); options.className = 'arena-options';
    item.o.forEach((text, index) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'arena-choice';
      button.dataset.arenaTeam = team; button.dataset.arenaRound = String(game.round); button.dataset.arenaChoice = String(index);
      const letterSpan = document.createElement('span'); letterSpan.className = 'arena-choice-letter'; letterSpan.textContent = letter[index];
      const label = document.createElement('span'); label.className = 'arena-choice-text'; label.textContent = text;
      button.append(letterSpan, label);
      button.addEventListener('click', () => acceptAnswer(team, game.round, index));
      options.append(button);
    });
    const feedback = document.createElement('p'); feedback.className = 'arena-answer-feedback'; feedback.dataset.feedback = team;
    card.append(header, q, en, options, feedback);
    return card;
  }

  function draw() {
    const stats = window.getTeamStats?.() || { a: { score: 0, rounds: 0 }, b: { score: 0, rounds: 0 } };
    arena.querySelector('#arena-round-label').textContent = game.over ? 'HASIL AKHIR' : `RONDE ${String(Math.min(game.round + 1, 5)).padStart(2, '0')}`;
    arena.querySelector('#arena-round-caption').textContent = game.over ? 'Permainan selesai' : 'Lima ronde menuju kemenangan';
    const guestWaiting = document.body.classList.contains('room-client') && !timerIsRunning();
    arena.querySelector('#arena-live-label').textContent = game.over ? 'GAME SELESAI' : guestWaiting ? 'MENUNGGU TIMER' : timerIsRunning() ? 'JAWAB SEKARANG' : 'SIAP BERMAIN';
    const pips = Array.from({ length: 5 }, (_, index) => `<span class="arena-round-pip ${index < game.round ? 'is-done' : ''} ${index === game.round && !game.over ? 'is-current' : ''}">${index + 1}</span>`).join('');
    progress.innerHTML = pips;
    questions.replaceChildren(makeQuestionCard('a'), makeQuestionCard('b'));
    for (const team of ['a', 'b']) {
      const status = arena.querySelector(`[data-status="${team}"]`);
      const feedback = arena.querySelector(`[data-feedback="${team}"]`);
      const buttons = [...arena.querySelectorAll(`[data-arena-team="${team}"]`)];
      if (game.over) status.textContent = 'SELESAI';
      else if (game.revealed) status.textContent = game.correct[team] ? 'BENAR · +10' : 'COBA LAGI';
      else if (game.submitted[team] || game.pending[team] !== null) status.textContent = 'JAWABAN TERKUNCI';
      else status.textContent = `${stats[team].score} POIN`;
      if (game.revealed) {
        buttons.forEach((button, index) => {
          button.disabled = true;
          if (index === questionSets[team][game.round].c) button.classList.add('is-correct');
          else if (index === game.answers[team]) button.classList.add('is-wrong');
        });
        feedback.textContent = game.correct[team] ? 'Tepat sekali! Tim mendapat 10 poin.' : `Jawaban benar: ${letter[questionSets[team][game.round].c]}. ${questionSets[team][game.round].o[questionSets[team][game.round].c]}.`;
      } else {
        buttons.forEach(button => { button.disabled = !timerIsRunning() || game.over || game.submitted[team] || game.pending[team] !== null; });
        feedback.textContent = game.pending[team] !== null && !game.submitted[team] ? 'Mengirim jawaban ke host…' : game.submitted[team] ? 'Jawaban terkunci. Menunggu tim lawan…' : game.over ? 'Waktu habis.' : timerIsRunning() ? 'Pilih satu jawaban.' : document.body.classList.contains('room-client') ? 'Jawaban terbuka setelah timer host dimulai.' : 'Mulai timer untuk membuka pilihan.';
      }
    }
    const nextButton = arena.querySelector('#arena-next-round');
    nextButton.hidden = !game.revealed || game.over;
    arena.querySelector('#arena-round-feedback').textContent = game.over ? winnerMessage(stats) : game.revealed ? 'Kedua jawaban sudah masuk. Siap lanjut?' : 'Kedua tim menjawab bersamaan. Jawaban dibuka setelah keduanya terkunci.';
    const result = arena.querySelector('#arena-celebration');
    result.hidden = !game.over;
    result.textContent = game.over ? winnerMessage(stats) : '';
    document.getElementById('team-a-score').textContent = String(stats.a.score).padStart(2, '0');
    document.getElementById('team-b-score').textContent = String(stats.b.score).padStart(2, '0');
    document.getElementById('round-a-label').textContent = `${stats.a.rounds} / 5 ronde`;
    document.getElementById('round-b-label').textContent = `${stats.b.rounds} / 5 ronde`;
  }

  function winnerMessage(stats) {
    if (stats.a.score === stats.b.score) {
      if (game.finishAt.a != null && game.finishAt.b != null && game.finishAt.a !== game.finishAt.b) return game.finishAt.a < game.finishAt.b ? '🏆 Skor seri! Team A menang karena menyelesaikan ronde terakhir lebih cepat.' : '🏆 Skor seri! Team B menang karena menyelesaikan ronde terakhir lebih cepat.';
      return `🤝 Skor akhir seri: ${stats.a.score}–${stats.b.score}. Kerja bagus, kedua tim!`;
    }
    return stats.a.score > stats.b.score ? `🏆 Team A menang! Skor akhir ${stats.a.score}–${stats.b.score}.` : `🏆 Team B menang! Skor akhir ${stats.b.score}–${stats.a.score}.`;
  }

  function publish() { draw(); window.publishTeamState?.(); }
  function acceptAnswer(team, round, choice) {
    if (!['a', 'b'].includes(team) || round !== game.round || !Number.isInteger(choice) || choice < 0 || choice > 3 || game.over || game.revealed || game.submitted[team] || !window.getTimerRunning?.()) return false;
    game.answers[team] = choice; game.submitted[team] = true; game.pending[team] = null;
    if (game.round === 4) { game.finishAt[team] = performance.now(); window.markTeamFinished?.(team); }
    if (game.submitted.a && game.submitted.b) {
      game.revealed = true;
      game.correct.a = game.answers.a === questionSets.a[game.round].c;
      game.correct.b = game.answers.b === questionSets.b[game.round].c;
      const stats = window.getTeamStats();
      ['a', 'b'].forEach(key => { stats[key].rounds = Math.max(stats[key].rounds, game.round + 1); if (game.correct[key]) stats[key].score += 10; });
      window.setTeamStats(stats);
      if (game.round === 4) { game.over = true; window.finishGameTimer?.(); }
    }
    publish();
    return true;
  }

  function advanceRound() {
    if (!game.revealed || game.over || !window.getTimerRunning?.()) return;
    game.round++;
    game.submitted = { a: false, b: false };
    game.answers = { a: null, b: null };
    game.correct = { a: false, b: false };
    game.revealed = false;
    game.pending = { a: null, b: null };
    publish();
  }

  function reset() {
    game.round = 0; game.submitted = { a: false, b: false }; game.answers = { a: null, b: null };
    game.correct = { a: false, b: false }; game.revealed = false; game.over = false;
    game.pending = { a: null, b: null }; game.finishAt = { a: null, b: null };
    draw();
    window.setTeamStats?.({ a: { score: 0, rounds: 0 }, b: { score: 0, rounds: 0 } });
  }

  function stateForRoom() {
    return { round: game.round, stats: window.getTeamStats?.(), submitted: { ...game.submitted }, revealed: game.revealed, answers: game.revealed ? { ...game.answers } : null, correct: game.revealed ? { ...game.correct } : null, over: game.over, finishAt: game.over ? { a: game.finishAt.a, b: game.finishAt.b } : null };
  }
  function receiveRoomState(value) {
    if (!value || !Number.isInteger(value.round)) return;
    game.round = Math.max(0, Math.min(4, value.round)); game.submitted = value.submitted || { a: false, b: false };
    game.revealed = Boolean(value.revealed); game.over = Boolean(value.over);
    game.answers = value.answers || { a: null, b: null }; game.correct = value.correct || { a: false, b: false };
    game.finishAt = value.finishAt || { a: null, b: null }; game.pending = { a: null, b: null };
    if (value.stats) window.setTeamStats?.(value.stats);
    draw();
  }

  window.getArenaState = stateForRoom;
  window.receiveArenaState = receiveRoomState;
  window.acceptArenaAnswer = acceptAnswer;
  window.advanceArenaRound = advanceRound;
  window.resetArenaQuiz = reset;
  window.setArenaTimerRunning = () => draw();
  window.markArenaPending = (team, round, choice) => { if (round === game.round && !game.submitted[team]) { game.pending[team] = choice; draw(); } };
  window.endArenaQuiz = () => {
    if (!game.over) {
      if (!game.revealed) {
        const stats = window.getTeamStats();
        ['a', 'b'].forEach(team => {
          if (game.submitted[team]) {
            game.correct[team] = game.answers[team] === questionSets[team][game.round].c;
            stats[team].rounds = Math.max(stats[team].rounds, game.round + 1);
            if (game.correct[team]) stats[team].score += 10;
          }
        });
        game.revealed = true;
        window.setTeamStats(stats);
      }
      game.over = true;
      publish();
    }
  };
  arena.querySelector('#arena-next-round').addEventListener('click', advanceRound);
  const resetButton = document.createElement('button');
  resetButton.type = 'button'; resetButton.id = 'arena-reset'; resetButton.className = 'arena-reset'; resetButton.textContent = 'Mulai ulang permainan ↺';
  scoreboard.append(resetButton);
  resetButton.addEventListener('click', () => document.getElementById('timer-reset').click());
  const oldScoreActions = scoreboard.querySelectorAll('.score-actions');
  oldScoreActions.forEach(actions => actions.hidden = true);
  const oldReset = scoreboard.querySelector('#score-reset');
  if (oldReset) oldReset.hidden = true;
  const scoreboardHeading = scoreboard.querySelector('.scoreboard-title h3');
  if (scoreboardHeading) scoreboardHeading.textContent = 'Skor langsung';
  arena.querySelector('.arena-rules').open = false;
  draw();
})();
