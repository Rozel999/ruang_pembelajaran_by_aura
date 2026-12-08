const questionBank = [
  { topic: 'FEMALE SYSTEM · SISTEM PEREMPUAN', question: 'Where does fertilization usually occur?', english: 'Di manakah pembuahan biasanya terjadi?', options: [['Uterus','Rahim'], ['Ovary','Ovarium'], ['Fallopian tube','Tuba falopi'], ['Vagina','Vagina']], answer: 2, explain: 'Correct! Fertilization usually occurs in a fallopian tube. · Benar! Pembuahan biasanya terjadi di tuba falopi.' },
  { topic: 'MALE SYSTEM · SISTEM LAKI-LAKI', question: 'Where do sperm cells mature?', english: 'Di manakah sel sperma mengalami pematangan?', options: [['Testes','Testis'], ['Epididymis','Epididimis'], ['Urethra','Uretra'], ['Prostate gland','Kelenjar prostat']], answer: 1, explain: 'Correct! Sperm mature in the epididymis. · Benar! Sperma matang di epididimis.' },
  { topic: 'FEMALE SYSTEM · SISTEM PEREMPUAN', question: 'Why is the uterus important?', english: 'Mengapa uterus penting?', options: [['It produces egg cells','Menghasilkan sel telur'], ['It produces sperm cells','Menghasilkan sel sperma'], ['It transports egg cells','Mengangkut sel telur'], ['It supports embryo and fetal development','Mendukung perkembangan embrio dan janin']], answer: 3, explain: 'Correct! The uterus supports embryo and fetal development. · Benar! Uterus mendukung perkembangan embrio dan janin.' },
  { topic: 'MALE SYSTEM · SISTEM LAKI-LAKI', question: 'Which organ produces sperm cells?', english: 'Organ manakah yang menghasilkan sel sperma?', options: [['Penis','Penis'], ['Vas deferens','Vas deferens'], ['Testes','Testis'], ['Epididymis','Epididimis']], answer: 2, explain: 'Correct! Sperm cells are produced in the testes. · Benar! Sel sperma dihasilkan di testis.' },
  { topic: 'FEMALE SYSTEM · SISTEM PEREMPUAN', question: 'Which organ produces egg cells?', english: 'Organ manakah yang menghasilkan sel telur?', options: [['Vagina','Vagina'], ['Ovary','Ovarium'], ['Uterus','Rahim'], ['Fallopian tube','Tuba falopi']], answer: 1, explain: 'Correct! The ovaries produce egg cells. · Benar! Ovarium menghasilkan sel telur.' },
  { topic: 'MALE SYSTEM · SISTEM LAKI-LAKI', question: 'Which structure transports sperm from the epididymis to the urethra?', english: 'Struktur apakah yang mengangkut sperma dari epididimis menuju uretra?', options: [['Prostate gland','Kelenjar prostat'], ['Vas deferens','Vas deferens'], ['Testes','Testis'], ['Scrotum','Skrotum']], answer: 1, explain: 'Correct! The vas deferens transports sperm. · Benar! Vas deferens mengangkut sperma.' }
];
function shuffledQuestions() {
  const shuffled = [...questionBank];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}
let quizQuestions = shuffledQuestions();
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
  byId('quiz-count').textContent = `QUESTION ${String(currentQuestion + 1).padStart(2, '0')} / ${String(quizQuestions.length).padStart(2, '0')} · PERTANYAAN`;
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
    const label = document.createElement('span'); label.className = 'option-label';
    label.innerHTML = `<strong>${option[0]}</strong><small>${option[1]}</small>`;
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
  else { buttons[index].classList.add('incorrect'); feedback.textContent = 'Not quite · Belum tepat. ' + quizQuestions[currentQuestion].explain; feedback.classList.add('is-wrong'); }
  byId('quiz-progress-bar').style.width = `${((currentQuestion + 1) / quizQuestions.length) * 100}%`;
  byId('next-question').disabled = false;
}
byId('next-question').addEventListener('click', () => {
  if (!answered) return;
  if (currentQuestion < quizQuestions.length - 1) { currentQuestion++; renderQuestion(); }
  else {
    byId('question-topic').textContent = 'SELESAI';
    byId('question-number').textContent = '✓';
    byId('question-text').textContent = `Quiz complete! Your score: ${score} out of 60.`;
    byId('question-translation').textContent = score === 60 ? 'Kuis selesai! Skormu 60. Hebat, semua jawaban benar!' : `Kuis selesai! Skormu ${score} dari 60. Terima kasih sudah mencoba—baca kembali materinya, ya!`;
    byId('answer-options').replaceChildren(); byId('quiz-feedback').textContent = '';
    byId('next-question').textContent = 'Retry quiz / Ulangi kuis ↺';
    byId('next-question').disabled = false;
    byId('next-question').onclick = () => { currentQuestion = 0; score = 0; quizQuestions = shuffledQuestions(); byId('quiz-score').textContent = '0'; byId('next-question').onclick = null; renderQuestion(); };
  }
});
renderQuestion();

let remaining = 180;
let timerId = null;
let gameHasEnded = false;
const showTimer = () => { byId('timer-display').textContent = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`; byId('timer-progress').style.width = `${(remaining / 180) * 100}%`; };
byId('timer-start').addEventListener('click', () => {
  if (gameHasEnded) return;
  if (timerId) { clearInterval(timerId); timerId = null; byId('timer-start').innerHTML = 'Resume / Lanjutkan <span>▶</span>'; window.setArenaTimerRunning?.(false); window.publishTeamState?.(); return; }
  if (remaining <= 0) remaining = 180;
  byId('timer-start').innerHTML = 'Pause / Jeda <span>Ⅱ</span>';
  window.publishTeamState?.();
  timerId = setInterval(() => { remaining--; showTimer(); window.publishTeamState?.(); if (remaining <= 0) { clearInterval(timerId); timerId = null; gameHasEnded = true; byId('timer-start').innerHTML = 'Time is up / Waktu habis'; byId('timer-start').disabled = true; window.endArenaQuiz?.(); byId('game-result').textContent = 'Time is up. Check the final team scores. · Waktu habis. Lihat skor akhir kedua tim.'; renderScores(); window.publishTeamState?.(); } }, 1000);
  window.setArenaTimerRunning?.(true);
  window.publishTeamState?.();
});
  byId('timer-reset').addEventListener('click', () => { clearInterval(timerId); timerId = null; remaining = 180; gameHasEnded = false; showTimer(); byId('timer-start').disabled = false; byId('timer-start').innerHTML = 'Start timer / Mulai <span>▶</span>'; window.resetArenaQuiz?.(); renderScores(); window.publishTeamState?.(); });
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
    byId(`round-${team}-label`).textContent = `${teams[team].rounds} / 5 rounds · ronde`;
    document.querySelectorAll(`[data-team="${team}"]`).forEach(button => { button.disabled = teams[team].rounds >= 5 || gameHasEnded; });
  });
  const result = byId('game-result');
  if (gameHasEnded && (teams.a.rounds < 5 || teams.b.rounds < 5)) {
    if (teams.a.score === teams.b.score) result.textContent = `Time is up: tied at ${teams.a.score}–${teams.b.score}. Ask your teacher to decide. · Waktu habis: skor seri. Minta guru menentukan hasil.`;
    else result.textContent = `Time is up! ${teams.a.score > teams.b.score ? 'Team A' : 'Team B'} leads ${Math.max(teams.a.score, teams.b.score)}–${Math.min(teams.a.score, teams.b.score)}. · Waktu habis! Tim unggul dengan skor tersebut.`;
    window.publishTeamState?.();
    return;
  }
  if (teams.a.rounds === 5 && teams.b.rounds === 5) {
    if (teams.a.score === teams.b.score && teams.a.finish !== teams.b.finish) result.textContent = teams.a.finish < teams.b.finish ? 'Tie! Team A wins by finishing first. · Seri! Team A menang karena selesai lebih cepat.' : 'Tie! Team B wins by finishing first. · Seri! Team B menang karena selesai lebih cepat.';
    else if (teams.a.score === teams.b.score) result.textContent = 'It is a tie! Both teams finished together. · Skor seri! Kedua tim selesai bersamaan.';
    else result.textContent = teams.a.score > teams.b.score ? 'Congratulations, Team A wins! Great teamwork. · Selamat, Team A menang! Kerja sama yang hebat.' : 'Congratulations, Team B wins! Great teamwork. · Selamat, Team B menang! Kerja sama yang hebat.';
  } else if (teams.a.rounds === 5 || teams.b.rounds === 5) result.textContent = 'One team has finished five rounds. Record the time in case of a tie. · Satu tim selesai lima ronde. Catat waktu jika skor seri.';
  else result.textContent = `${teams.a.rounds + teams.b.rounds} rounds recorded. Keep it up! · Ronde dicatat. Terus semangat!`;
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
  byId('reflection-feedback').textContent = button.dataset.feeling === 'happy' ? 'Glad to hear it! Keep your curiosity alive. · Senang mendengarnya! Terus pelihara rasa ingin tahumu 😊' : 'Thanks for sharing. Asking questions and learning more is great. · Terima kasih sudah jujur. Bertanya dan belajar lagi itu hebat 😢';
}));
