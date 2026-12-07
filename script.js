const quizQuestions = [
  { topic: 'SISTEM PEREMPUAN', question: 'Di manakah pembuahan biasanya terjadi?', english: 'Where does fertilization usually occur?', options: ['Uterus', 'Ovarium', 'Tuba falopi', 'Vagina'], answer: 2, explain: 'Benar! Pembuahan biasanya terjadi di tuba falopi.' },
  { topic: 'SISTEM LAKI-LAKI', question: 'Di manakah sel sperma mengalami pematangan?', english: 'Where do sperm cells mature?', options: ['Testis', 'Epididimis', 'Uretra', 'Kelenjar prostat'], answer: 1, explain: 'Benar! Sel sperma mengalami pematangan di epididimis.' },
  { topic: 'SISTEM PEREMPUAN', question: 'Mengapa uterus penting?', english: 'Why is the uterus important?', options: ['Menghasilkan sel telur', 'Menghasilkan sel sperma', 'Mengangkut sel telur', 'Mendukung perkembangan embrio dan janin'], answer: 3, explain: 'Benar! Uterus mendukung perkembangan embrio dan janin.' },
  { topic: 'SISTEM LAKI-LAKI', question: 'Organ manakah yang menghasilkan sel sperma?', english: 'Which organ produces sperm cells?', options: ['Penis', 'Vas deferens', 'Testis', 'Epididimis'], answer: 2, explain: 'Benar! Sel sperma dihasilkan di testis.' },
  { topic: 'SISTEM PEREMPUAN', question: 'Organ manakah yang menghasilkan sel telur?', english: 'Which organ produces egg cells?', options: ['Vagina', 'Ovarium', 'Uterus', 'Tuba falopi'], answer: 1, explain: 'Benar! Ovarium menghasilkan sel telur.' },
  { topic: 'SISTEM LAKI-LAKI', question: 'Organ apakah yang mengangkut sperma dari epididimis menuju uretra?', english: 'Which organ transports sperm from the epididymis to the urethra?', options: ['Kelenjar prostat', 'Vas deferens', 'Testis', 'Skrotum'], answer: 1, explain: 'Benar! Vas deferens mengangkut sperma menuju uretra.' }
];
let currentQuestion = 0;
let score = 0;
let answered = false;
const byId = id => document.getElementById(id);
function renderQuestion() {
  const item = quizQuestions[currentQuestion];
  answered = false;
  byId('question-topic').textContent = item.topic;
  byId('question-number').textContent = String(currentQuestion + 1).padStart(2, '0');
  byId('question-text').textContent = item.question;
  byId('question-translation').textContent = item.english;
  byId('quiz-count').textContent = `PERTANYAAN ${String(currentQuestion + 1).padStart(2, '0')} / ${String(quizQuestions.length).padStart(2, '0')}`;
  byId('quiz-progress-bar').style.width = `${(currentQuestion / quizQuestions.length) * 100}%`;
  byId('quiz-feedback').textContent = '';
  byId('quiz-feedback').className = 'quiz-feedback';
  byId('next-question').disabled = true;
  byId('next-question').innerHTML = currentQuestion === quizQuestions.length - 1 ? 'Lihat hasil <span>→</span>' : 'Selanjutnya <span>→</span>';
  const letters = ['A', 'B', 'C', 'D'];
  const options = byId('answer-options');
  options.replaceChildren(...item.options.map((option, index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'answer-option';
    const letter = document.createElement('span'); letter.className = 'option-letter'; letter.textContent = letters[index];
    const label = document.createElement('span'); label.textContent = option;
    button.append(letter, label);
    button.addEventListener('click', () => selectAnswer(index));
    return button;
  }));
}
function selectAnswer(index) {
  if (answered) return;
  answered = true;
  const buttons = [...byId('answer-options').children];
  buttons.forEach((button, i) => { button.disabled = true; if (i === quizQuestions[currentQuestion].answer) button.classList.add('correct'); });
  const feedback = byId('quiz-feedback');
  if (index === quizQuestions[currentQuestion].answer) { score += 10; byId('quiz-score').textContent = score; feedback.textContent = quizQuestions[currentQuestion].explain; }
  else { buttons[index].classList.add('incorrect'); feedback.textContent = 'Belum tepat. ' + quizQuestions[currentQuestion].explain; feedback.classList.add('is-wrong'); }
  byId('quiz-progress-bar').style.width = `${((currentQuestion + 1) / quizQuestions.length) * 100}%`;
  byId('next-question').disabled = false;
}
byId('next-question').addEventListener('click', () => {
  if (!answered) return;
  if (currentQuestion < quizQuestions.length - 1) { currentQuestion++; renderQuestion(); }
  else {
    byId('question-topic').textContent = 'SELESAI';
    byId('question-number').textContent = '✓';
    byId('question-text').textContent = `Kuis selesai! Skormu ${score} dari 60.`;
    byId('question-translation').textContent = score === 60 ? 'Hebat, semua jawabanmu benar!' : 'Terima kasih sudah mencoba. Yuk, baca kembali materinya!';
    byId('answer-options').replaceChildren(); byId('quiz-feedback').textContent = '';
    byId('next-question').textContent = 'Ulangi kuis ↺';
    byId('next-question').disabled = false;
    byId('next-question').onclick = () => { currentQuestion = 0; score = 0; byId('quiz-score').textContent = '0'; byId('next-question').onclick = null; renderQuestion(); };
  }
});
renderQuestion();

let remaining = 180;
let timerId = null;
let gameHasEnded = false;
const showTimer = () => { byId('timer-display').textContent = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`; byId('timer-progress').style.width = `${(remaining / 180) * 100}%`; };
byId('timer-start').addEventListener('click', () => {
  if (gameHasEnded) return;
  if (timerId) { clearInterval(timerId); timerId = null; byId('timer-start').innerHTML = 'Lanjutkan <span>▶</span>'; window.setArenaTimerRunning?.(false); window.publishTeamState?.(); return; }
  if (remaining <= 0) remaining = 180;
  byId('timer-start').innerHTML = 'Jeda <span>Ⅱ</span>';
  window.publishTeamState?.();
  timerId = setInterval(() => { remaining--; showTimer(); window.publishTeamState?.(); if (remaining <= 0) { clearInterval(timerId); timerId = null; gameHasEnded = true; byId('timer-start').innerHTML = 'Waktu habis'; byId('timer-start').disabled = true; window.endArenaQuiz?.(); byId('game-result').textContent = 'Waktu habis! Ronde dihentikan. Lihat skor akhir kedua tim.'; renderScores(); window.publishTeamState?.(); } }, 1000);
  window.setArenaTimerRunning?.(true);
  window.publishTeamState?.();
});
byId('timer-reset').addEventListener('click', () => { clearInterval(timerId); timerId = null; remaining = 180; gameHasEnded = false; showTimer(); byId('timer-start').disabled = false; byId('timer-start').innerHTML = 'Mulai timer <span>▶</span>'; window.resetArenaQuiz?.(); renderScores(); window.publishTeamState?.(); });
window.getTimerRunning = () => Boolean(timerId);
window.getGameEnded = () => gameHasEnded;
window.finishGameTimer = () => { clearInterval(timerId); timerId = null; gameHasEnded = true; byId('timer-start').disabled = true; byId('timer-start').textContent = 'Selesai!'; renderScores(); window.publishTeamState?.(); };
showTimer();

const teams = { a: { score: 0, rounds: 0, finish: null }, b: { score: 0, rounds: 0, finish: null } };
window.getTeamStats = () => ({ a: { score: teams.a.score, rounds: teams.a.rounds }, b: { score: teams.b.score, rounds: teams.b.rounds } });
window.setTeamStats = state => {
  ['a', 'b'].forEach(team => { if (state?.[team]) { teams[team].score = Number(state[team].score) || 0; teams[team].rounds = Number(state[team].rounds) || 0; if (teams[team].rounds === 0) teams[team].finish = null; } });
  renderScores();
};
window.markTeamFinished = team => { if (teams[team] && teams[team].finish == null) teams[team].finish = performance.now(); };
function renderScores() {
  ['a', 'b'].forEach(team => {
    byId(`team-${team}-score`).textContent = String(teams[team].score).padStart(2, '0');
    byId(`round-${team}-label`).textContent = `${teams[team].rounds} / 5 ronde`;
    document.querySelectorAll(`[data-team="${team}"]`).forEach(button => { button.disabled = teams[team].rounds >= 5 || gameHasEnded; });
  });
  const result = byId('game-result');
  if (gameHasEnded && (teams.a.rounds < 5 || teams.b.rounds < 5)) {
    if (teams.a.score === teams.b.score) result.textContent = `Waktu habis dengan skor seri ${teams.a.score}–${teams.b.score}. Minta guru menentukan hasil.`;
    else result.textContent = `Waktu habis! ${teams.a.score > teams.b.score ? 'Team A' : 'Team B'} unggul dengan skor ${Math.max(teams.a.score, teams.b.score)}–${Math.min(teams.a.score, teams.b.score)}.`;
    window.publishTeamState?.();
    return;
  }
  if (teams.a.rounds === 5 && teams.b.rounds === 5) {
    if (teams.a.score === teams.b.score && teams.a.finish !== teams.b.finish) result.textContent = teams.a.finish < teams.b.finish ? 'Skor seri! Team A menang karena menyelesaikan ronde lebih cepat.' : 'Skor seri! Team B menang karena menyelesaikan ronde lebih cepat.';
    else if (teams.a.score === teams.b.score) result.textContent = 'Skor seri! Kedua tim menyelesaikan permainan bersamaan.';
    else result.textContent = teams.a.score > teams.b.score ? 'Selamat, Team A menang! Kerja sama yang hebat.' : 'Selamat, Team B menang! Kerja sama yang hebat.';
  } else if (teams.a.rounds === 5 || teams.b.rounds === 5) result.textContent = 'Satu tim selesai lima ronde. Catat waktu untuk menentukan hasil jika seri.';
  else result.textContent = `${teams.a.rounds + teams.b.rounds} ronde dicatat. Terus semangat!`;
  window.publishTeamState?.();
}
document.querySelectorAll('.score-actions button').forEach(button => button.addEventListener('click', () => {
  const team = button.dataset.team;
  if (teams[team].rounds >= 5) return;
  teams[team].rounds++;
  if (button.dataset.correct === 'true') teams[team].score += 10;
  if (teams[team].rounds === 5) teams[team].finish = performance.now();
  renderScores();
}));
byId('score-reset').addEventListener('click', () => { teams.a = { score: 0, rounds: 0, finish: null }; teams.b = { score: 0, rounds: 0, finish: null }; gameHasEnded = false; byId('timer-start').disabled = false; renderScores(); });
document.querySelectorAll('.reflection-choice').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.reflection-choice').forEach(choice => choice.classList.remove('selected'));
  button.classList.add('selected');
  byId('reflection-feedback').textContent = button.dataset.feeling === 'happy' ? 'Senang mendengarnya! Terus pelihara rasa ingin tahumu 😊' : 'Terima kasih sudah jujur. Bertanya dan belajar lagi itu hebat 😢';
}));
