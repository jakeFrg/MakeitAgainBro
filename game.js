(() => {
  'use strict';

  /* ==========================================================================
     1. CONFIGURACIÓN
     ========================================================================== */

  // Mapa de respaldo para jugar sin cargar un JSON. "boost: true" = gema especial.
  const DEFAULT_CHART = {
    offsetMs: 0,
    notes: [
      {timeMs:1000,lane:0},{timeMs:1500,lane:2},{timeMs:2000,lane:1},{timeMs:2500,lane:3},
      {timeMs:3000,lane:0},{timeMs:3250,lane:2,boost:true},{timeMs:3500,lane:1},{timeMs:4000,lane:3},
      {timeMs:4500,lane:2},{timeMs:5000,lane:0},{timeMs:5500,lane:1},{timeMs:5750,lane:3},
      {timeMs:6000,lane:2},{timeMs:6500,lane:0},{timeMs:7000,lane:3,boost:true},{timeMs:7500,lane:1},
      {timeMs:8000,lane:0},{timeMs:8250,lane:1},{timeMs:8500,lane:2},{timeMs:9000,lane:3},
      {timeMs:9500,lane:1},{timeMs:10000,lane:2},{timeMs:10500,lane:0},{timeMs:11000,lane:3},
      {timeMs:11500,lane:2},{timeMs:11750,lane:0,boost:true},{timeMs:12000,lane:1},{timeMs:12500,lane:3},
      {timeMs:13000,lane:0},{timeMs:13500,lane:2},{timeMs:14000,lane:1},{timeMs:14500,lane:3},
      {timeMs:15000,lane:2},{timeMs:15500,lane:1,boost:true},{timeMs:15750,lane:3},{timeMs:16000,lane:0}
    ]
  };

  // La campaña abre con un fragmento didáctico de ProDigio y después continúa
  // con las tres canciones de historia. Hazlo Otra Vez cierra la secuencia.
  const STORY_SONG_CONFIG = [
    {id:'prodigio-tutorial', title:'Tutorial · ProDigio', audio:'Musica/Pro-digio.mp3', chart:'charts/Pro-digio-chart.json', scenario:'tutorial', tutorial:true, noteEndMs:48000, durationMs:50000},
    {id:'no-me-digas', title:'No Me Digas Que No', audio:'Musica/NoMeDigasQueNo.mp3', chart:'charts/NoMeDigasQueNo-chart.json', scenario:'no-me-digas'},
    {id:'me-gustan', title:'Me Gustan Loquitas', audio:'Musica/MeGustanLoquitas.mp3', chart:'charts/MeGustanLoquitas-chart.json', scenario:'me-gustan'},
    {id:'hazlo-otra-vez', title:'Hazlo Otra Vez', audio:'Musica/HazloOtraVez.mp3', chart:'charts/HazloOtraVez-chart.json', scenario:'hazlo-otra-vez'}
  ];

  // Teclas por carril (Espacio queda reservado para el impulso), nombres y colores.
  const DEFAULT_LANE_KEYS = ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'];
  const LANE_NAMES  = ['Carril 1', 'Carril 2', 'Carril 3', 'Carril 4'];
  const LANE_COLORS = ['#50e7f2', '#ff4db8', '#a989ff', '#ff8a32'];

  // El trapecio de la pista empieza al 40% de su altura; laneCenterAt() calcula
  // el centro de cada carril a cualquier altura para que notas y receptores
  // sigan el mismo ancho que las líneas de perspectiva.

  // Acierto e impulso.
  const HIT_WINDOW_MS = 150;                // margen máximo de acierto para notas separadas
  const BOOST_COST = 25;                    // energía mínima (%) para activar el impulso
  const BOOST_DURATION_MS = 8000;           // duración máxima del impulso con la barra llena
  const SPECIAL_CHARGE_AMOUNT = 25;         // energía (%) que da una gema especial
  const SPECIAL_CHARGE_DURATION_MS = 1200;  // la energía se suma poco a poco durante este tiempo

  // Dificultades: velocidad de caída, separación mínima entre notas y ajustes del modo práctica.
  const DIFFICULTIES = {
    easy:   {leadMs:2850, minGapMs:550, hitWindowMs:240, practiceCount:45,  practiceMinGapMs:900, practiceMaxGapMs:1400},
    normal: {leadMs:2500, minGapMs:300, hitWindowMs:150, practiceCount:75,  practiceMinGapMs:650, practiceMaxGapMs:1150},
    hard:   {leadMs:1800, minGapMs:180, hitWindowMs:90, practiceCount:100, practiceMinGapMs:350, practiceMaxGapMs:750}
  };

  // Desempeño: barra de vida del jugador (llega a 0 = derrota).
  const MAX_PERFORMANCE = 100;
  const MISS_PERFORMANCE_PENALTY = 10;
  const PERFORMANCE_RECOVERY = {excellent:5, good:3, okay:2, poor:1, hold:5};

  // Claves de guardado en el navegador (localStorage).
  const BEST_SCORE_KEY = 'ritmo-best-score-v1';
  const PLAYER_PROFILE_KEY = 'ritmo-player-profile-v1';
  const PLAYER_LEADERBOARD_KEY = 'ritmo-local-leaderboard-v1';
  const PLAYER_NAME_KEY='miab-player-name-v1';
  const LANE_KEYS_STORAGE_KEY = 'ritmo-lane-keys-v1';
  const DIFFICULTY_STORAGE_KEY = 'ritmo-difficulty-v1';
  const EFFECTS_VOLUME_KEY = 'ritmo-volume';
  const MUSIC_VOLUME_KEY = 'ritmo-music-volume';

  // Perfil inicial del jugador (también define qué campos se leen del guardado).
  const EMPTY_PLAYER_PROFILE = {
    bestScore:0, totalScore:0, popularity:50, levelsCompleted:0, gamesPlayed:0,
    totalHits:0, totalMisses:0, bestCombo:0, lastScore:0, lastAccuracy:0,
    lastPerformance:100, performanceSum:0, performanceRuns:0
  };

  /* ==========================================================================
     2. ELEMENTOS DE LA PÁGINA
     ========================================================================== */

  const $ = selector => document.querySelector(selector);

  // Pista y marcador.
  const stage            = $('#stage');
  const notesBox         = $('#notes');
  const clockEl          = $('#clock');
  const feedback         = $('#feedback');
  const message          = $('#stageMessage');
  const concertResultScreen = $('#concertResultScreen');
  const concertResultImage = $('#concertResultImage');
  const judgementDisplay = $('#judgementDisplay');
  const scoreEl          = $('#score');
  const comboEl          = $('#combo');
  const multiplierEl     = $('#comboMultiplier');
  const bestComboEl      = $('#bestCombo');
  const bestScoreEl      = $('#bestScore');
  const receptors        = Array.from(document.querySelectorAll('.receptor'));

  // Barras de desempeño e impulso.
  const boostFill        = $('#boostFill');
  const boostStatus      = $('#boostStatus');
  const boostMeter       = $('.boost-meter');

  // Perfil del jugador y ranking.
  const profilePopularity         = $('#profilePopularity');
  const profileLevels             = $('#profileLevels');
  const profileTotalScore         = $('#profileTotalScore');
  const profileAccuracy           = $('#profileAccuracy');
  const profileAveragePerformance = $('#profileAveragePerformance');
  const leaderboardList           = $('#leaderboardList');
  const profilePlayerName = $('#profilePlayerName');

  // Opciones, canción y volúmenes.
  const difficultySelect = $('#difficulty');
  const songAudio        = $('#songAudio');
  const songFileInput    = $('#songFile');
  const songName         = $('#songName');
  const songProgressBar = $('#songProgressBar');
  const songProgressFill = $('#songProgressFill');
  const performanceMeter = $('#performanceMeter');
  const performanceFill = $('#performanceFill');
  const performanceValue = $('#performanceValue');
  const musicVolume      = $('#musicVolume');
  const musicVolumeValue = $('#musicVolumeValue');
  const volumeControl    = $('#volumeControl');
  const volumeValue      = $('#volumeValue');
  const levelMusic       = $('#musicaNivel');
  const countdownScreen  = $('#countdownScreen');
  const countdownNumber  = $('#countdownNumber');

  /* ==========================================================================
     3. ESTADO
     ========================================================================== */

  // Mapa
  let chart = DEFAULT_CHART;          // mapa que se está jugando
  let selectedChart = DEFAULT_CHART;  // mapa elegido por el jugador (se restaura al salir de práctica)
  let chartLoadVersion = 0;           // impide que una carga tardía reemplace el mapa más reciente
  let storyPlaylist = [];
  let storyPlaylistReady = Promise.resolve([]);
  let storyCampaignActive = false;
  let storyStageIndex = -1;
  let galleryLevelActive = false;
  const laneResultTimers = new Map();
  let customSongSelected = false;
  let customChartSelected = false;
  let notes = [];
  let notesByLane = [[], [], [], []]; // búsqueda rápida de notas pendientes por carril

  // Teclas
  let laneKeys = [...DEFAULT_LANE_KEYS];
  let bindingLane = null;             // carril esperando una nueva tecla
  const heldLaneKeys = new Set();     // carriles con la tecla mantenida

  // Reloj de la partida
  let running = false;
  let preRoll = false;                // cuenta previa (ya no se activa en esta versión)
  let countdownActive = false;
  let countdownTimer = 0;
  let countdownToken = 0;
  let countdownWasMuted = false;
  let startedAt = 0;
  let preRollStartedAt = 0;
  let pausedAt = 0;
  let songStarted = false;            // true cuando el MP3 ya empezó y manda el reloj
  let songObjectUrl = '';
  let leadMs = DIFFICULTIES.normal.leadMs; // tiempo de caída según la dificultad elegida

  // Puntuación de la partida
  let score = 0;
  let combo = 0;
  let bestCombo = 0;
  let hits = 0;
  let misses = 0;
  let playerPerformance = MAX_PERFORMANCE;

  // Progreso guardado
  let playerProfile = readPlayerProfile();
  let playerLeaderboard = readLocalLeaderboard();
  let bestScore = playerProfile.bestScore;
  let profileSaveTimer = 0;
  let resultScreenTimer = 0;
  let campaignRun={score:0,hits:0,misses:0,bestCombo:0};

  // Impulso
  let energy = 0;                     // energía del impulso (0 a 100)
  let pendingEnergy = [];             // cargas de gemas especiales aún sumándose
  let boostActiveUntil = -1;          // momento en que termina el impulso (-1 = inactivo)
  let boostLastTickAt = -1;

  // Efectos
  let judgementAnimation = null;
  const receptorFlashTimers = [0, 0, 0, 0];
  let feedbackAudioContext = null;
  let feedbackOscillator = null;
  let feedbackGain = null;
  let feedbackVolume = 0.2;

  /* ==========================================================================
     4. UTILIDADES
     ========================================================================== */

  // Teclas de un solo carácter se guardan en minúscula.
  const normalizeKey = key => (key.length === 1 ? key.toLowerCase() : key);

  // Etiqueta corta de una tecla para los botones de asignación.
  function keyLabel(key) {
    const labels = {ArrowLeft:'←', ArrowDown:'↓', ArrowUp:'↑', ArrowRight:'→'};
    return labels[key] || (key.length === 1 ? key.toUpperCase() : key);
  }

  function formatTime(ms) {
    const seconds = Math.max(0, Math.floor(ms / 1000));
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }

  // Actualiza la barra inferior usando el reloj del MP3; si no hay duración disponible, usa el mapa.
  function updateSongProgress(timeMs = 0) {
    const chartDurationMs = chart.notes.reduce((latest, note) => Math.max(latest, Number(note.timeMs) || 0), 0);
    const audioDurationMs = Number.isFinite(songAudio.duration) ? songAudio.duration * 1000 : 0;
    const activeSong = storyCampaignActive ? storyPlaylist[storyStageIndex] : null;
    const durationMs = Number.isFinite(activeSong?.durationMs)
      ? activeSong.durationMs
      : audioDurationMs > 0 ? audioDurationMs : chartDurationMs;
    const rawElapsedMs = songStarted ? songAudio.currentTime * 1000 : Math.max(0, timeMs);
    const elapsedMs = Math.min(durationMs || rawElapsedMs, rawElapsedMs);
    const percent = durationMs > 0 ? Math.max(0, Math.min(100, elapsedMs / durationMs * 100)) : 0;
    songProgressFill.style.width = `${percent}%`;
    songProgressBar.setAttribute('aria-valuenow', String(Math.round(percent)));
  }

  // Tiempo de la partida en ms; si hay MP3 sonando, él manda el reloj.
  function chartTime() {
    if (!running) return pausedAt;
    if (preRoll) return performance.now() - preRollStartedAt - leadMs;
    if (songStarted) return songAudio.currentTime * 1000;
    return performance.now() - startedAt;
  }

  // Tiempo de la canción: reloj de la partida más el desfase del mapa.
  const songClock = () => chartTime() + (chart.offsetMs || 0);

  // Centro horizontal (%) de un carril a una altura relativa de la pista
  // (0 = borde superior, 1 = borde inferior). Reproduce el trapecio que dibuja
  // .highway: arriba va del 30% al 70% y abajo del 2% al 98%.
  function laneCenterAt(lane, ratio) {
    const t = Math.max(0, Math.min(1, (ratio - 0.4) / 0.6));
    const left = 30 - 28 * t;
    const right = 70 + 28 * t;
    return left + (lane + 0.5) * (right - left) / 4;
  }

  // ¿Está activo el modo práctica? (la práctica no guarda estadísticas).
  const isPracticeMode = () => document.body.classList.contains('practice-mode');

  // Detiene la música de fondo del nivel y la regresa al inicio.
  function stopLevelMusic() {
    levelMusic.pause();
    levelMusic.currentTime = 0;
  }

  /* ==========================================================================
     5. PROGRESO GUARDADO (perfil, mejor puntuación y ranking)
     ========================================================================== */

  // Lee el perfil guardado; ignora valores inválidos.
  function readPlayerProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(PLAYER_PROFILE_KEY) || '{}');
      const profile = {...EMPTY_PLAYER_PROFILE};
      for (const key of Object.keys(profile)) {
        const value = Number(saved[key]);
        if (Number.isFinite(value) && value >= 0) profile[key] = value;
      }
      return profile;
    } catch (error) {
      return {...EMPTY_PLAYER_PROFILE};
    }
  }

  // Lee el ranking local guardado.
  function readLocalLeaderboard() {
    try {
      const records = JSON.parse(localStorage.getItem(PLAYER_LEADERBOARD_KEY) || '[]');
      return Array.isArray(records) ? records.filter(record => record && Number.isFinite(Number(record.score))) : [];
    } catch (error) { return []; }
  }

  // Ajusta la popularidad y recupera la mejor puntuación guardada (se llama al arrancar).
  function loadStoredProgress() {
    playerProfile.popularity = Math.min(100, playerProfile.popularity);
    try { bestScore = Math.max(bestScore, Number(localStorage.getItem(BEST_SCORE_KEY)) || 0); } catch (error) {}
    playerProfile.bestScore = bestScore;
  }

  // Guarda perfil, mejor puntuación y ranking; agrupa guardados cercanos para no escribir en cada cuadro.
  function savePlayerProfile(immediate = false) {
    if (profileSaveTimer) clearTimeout(profileSaveTimer);
    const save = () => {
      profileSaveTimer = 0;
      try {
        localStorage.setItem(PLAYER_PROFILE_KEY, JSON.stringify(playerProfile));
        localStorage.setItem(BEST_SCORE_KEY, String(playerProfile.bestScore));
        localStorage.setItem(PLAYER_LEADERBOARD_KEY, JSON.stringify(playerLeaderboard));
      } catch (error) {}
    };
    if (immediate) save();
    else profileSaveTimer = setTimeout(save, 180);
  }

  /* ==========================================================================
     6. INTERFAZ (mensajes, puntos, barras, perfil, teclas)
     ========================================================================== */

  // Mensaje de texto del juego (LISTO, FALLO, etc.).
  function setFeedback(text, color = 'var(--cyan)') {
    feedback.textContent = text;
    feedback.style.color = color;
  }

  // Muestra un instante la calidad del golpe (EXCELENTE, MALO...) con una animación.
  function showJudgement(label, color) {
    judgementDisplay.textContent = label;
    judgementDisplay.style.color = color;
    if (judgementAnimation) judgementAnimation.cancel();
    judgementAnimation = judgementDisplay.animate([
      {opacity:0, transform:'scale(.95) translateY(2px)', filter:'drop-shadow(0 0 0 currentColor)', offset:0},
      {opacity:1, transform:'scale(1.07) translateY(0)', filter:'drop-shadow(0 0 10px currentColor)', offset:.2},
      {opacity:1, transform:'scale(1) translateY(0)', filter:'drop-shadow(0 0 6px currentColor)', offset:.42},
      {opacity:0, transform:'scale(1) translateY(-1px)', filter:'drop-shadow(0 0 0 currentColor)', offset:1}
    ], {duration:760, easing:'ease-out', fill:'forwards'});
  }

  function showLaneResult(lane, label, color = '#ffffff') {
    const result = document.querySelector(`.lane-result[data-lane="${lane}"]`);
    if (!result) return;
    const oldTimer = laneResultTimers.get(lane);
    if (oldTimer) clearTimeout(oldTimer);
    result.getAnimations().forEach(animation => animation.cancel());
    result.textContent = label;
    result.style.color = color;
    result.style.opacity = '1';
    result.animate([{opacity:0, transform:'translateY(5px)'},{opacity:1, transform:'translateY(0)'}], {duration:120, easing:'ease-out'});
    laneResultTimers.set(lane, window.setTimeout(() => {
      result.style.opacity = '0';
      result.textContent = '';
      laneResultTimers.delete(lane);
    }, 900));
  }

  function clearLaneResults() {
    laneResultTimers.forEach(timer => clearTimeout(timer));
    laneResultTimers.clear();
    document.querySelectorAll('.lane-result').forEach(result => {
      result.getAnimations().forEach(animation => animation.cancel());
      result.textContent = '';
      result.style.opacity = '0';
    });
  }

  // Nivel de combo: x1 antes de 10 aciertos, x2 desde 10, x4 desde 20 y x8 desde 30.
  function comboTier() {
    if (combo >= 30) return 8;
    if (combo >= 20) return 4;
    if (combo >= 10) return 2;
    return 1;
  }

  const isBoostActive = time => boostActiveUntil >= 0 && time < boostActiveUntil;

  // Multiplicador total: nivel de combo (x2 más si el impulso está activo).
  function currentMultiplier(time = songClock()) {
    return comboTier() * (isBoostActive(time) ? 2 : 1);
  }

  // Refresca puntos, combo, multiplicador, mejores marcas y precisión.
  function updateScore(time = songClock()) {
    scoreEl.textContent = String(score).padStart(6, '0');
    comboEl.textContent = String(combo);
    multiplierEl.textContent = `x${currentMultiplier(time)}`;
    multiplierEl.dataset.tier = String(comboTier());
    multiplierEl.classList.toggle('boosted', isBoostActive(time));
    bestComboEl.textContent = String(playerProfile.bestCombo);
    bestScoreEl.textContent = String(bestScore).padStart(6, '0');
    if (score > bestScore) {
      bestScore = score;
      playerProfile.bestScore = bestScore;
      bestScoreEl.textContent = String(bestScore).padStart(6, '0');
    }
    updateProfileUI();
    savePlayerProfile();
  }

  // Muestra el perfil guardado y las 5 mejores partidas del ranking.
  function updateProfileUI() {
    try{profilePlayerName.textContent=localStorage.getItem(PLAYER_NAME_KEY)||'Jugador';}catch(error){}
    profilePopularity.textContent = `${Math.round(playerProfile.popularity)}%`;
    profileLevels.textContent = String(playerProfile.levelsCompleted);
    profileTotalScore.textContent = String(playerProfile.totalScore).padStart(6, '0');
    const attempts = playerProfile.totalHits + playerProfile.totalMisses;
    profileAccuracy.textContent = `${attempts ? Math.round(playerProfile.totalHits / attempts * 100) : 0}%`;
    const average = playerProfile.performanceRuns
      ? Math.round(playerProfile.performanceSum / playerProfile.performanceRuns)
      : 0;
    profileAveragePerformance.textContent = `${average}%`;

    leaderboardList.replaceChildren();
    if (!playerLeaderboard.length) {
      const row=document.createElement('tr');
      row.className='leaderboard-empty';
      const cell=document.createElement('td');
      cell.colSpan=3;
      cell.textContent='Aún no hay puntuaciones guardadas.';
      row.appendChild(cell);
      leaderboardList.appendChild(row);
      return;
    }
    const bestScoreByPlayer=new Map();
    playerLeaderboard.forEach(record=>{
      const name=String(record.name||'Jugador').trim()||'Jugador';
      const points=Math.max(0,Number(record.score)||0);
      const previous=bestScoreByPlayer.get(name);
      if(!previous||points>previous.score)bestScoreByPlayer.set(name,{name,score:points});
    });
    Array.from(bestScoreByPlayer.values())
      .sort((a,b)=>b.score-a.score)
      .slice(0,10)
      .forEach((record,index)=>{
        const row=document.createElement('tr');
        const rank=document.createElement('td');
        rank.className='leaderboard-rank';
        rank.textContent=String(index+1).padStart(2,'0');
        const name=document.createElement('td');
        name.className='leaderboard-name';
        name.textContent=record.name;
        const score=document.createElement('td');
        score.className='leaderboard-score';
        score.textContent=record.score.toLocaleString('es-MX')+' pts';
        row.append(rank,name,score);
        row.setAttribute('aria-label','Puesto '+(index+1)+': '+name.textContent+', '+score.textContent);
        leaderboardList.appendChild(row);
      });
  }

  // Refresca la barra de desempeño (verde, amarilla o roja según el nivel).
  function updatePerformance() {
    const value = Math.max(0, Math.min(MAX_PERFORMANCE, playerPerformance));
    const ratio = value / MAX_PERFORMANCE;
    const mix = ratio >= .5 ? (1 - ratio) * 2 : 1 - ratio * 2;
    const from = ratio >= .5 ? [0, 255, 36] : [255, 230, 0];
    const to = ratio >= .5 ? [255, 230, 0] : [255, 18, 32];
    const rgb = from.map((channel, index) => Math.round(channel + (to[index] - channel) * mix));
    stage.style.setProperty('--performance-frame', `rgb(${rgb.join(' ')})`);
    document.body.style.setProperty('--performance-gray', `${Math.round((1 - ratio) * 78)}%`);
    performanceFill.style.height = `${ratio * 100}%`;
    performanceFill.style.backgroundColor = `rgb(${rgb.join(' ')})`;
    performanceFill.style.boxShadow = `0 0 9px rgb(${rgb.join(' ')} / 60%)`;
    performanceValue.textContent = `${Math.round(value)}%`;
    performanceValue.style.color = `rgb(${rgb.join(' ')})`;
    performanceMeter.setAttribute('aria-valuenow', String(Math.round(value)));
    performanceMeter.dataset.level = ratio > .6 ? 'high' : ratio > .3 ? 'medium' : 'low';
  }

  // Refresca el relleno y el porcentaje de la barra de impulso.
  function updateBoostUI() {
    const percent = Math.max(0, Math.min(100, energy));
    boostFill.style.width = `${percent}%`;
    boostMeter.setAttribute('aria-valuenow', String(Math.round(percent)));
    boostStatus.textContent = `${Math.round(percent)}%`;
    boostMeter.closest('.combo-orb').style.setProperty('--boost-progress', `${percent}%`);
  }

  // Muestra la tecla de cada carril en los botones de configuración y en los receptores.
  function refreshKeyButtons() {
    document.querySelectorAll('.key-bind').forEach(button => {
      const lane = Number(button.dataset.bindLane);
      button.textContent = keyLabel(laneKeys[lane]);
      button.classList.toggle('waiting', bindingLane === lane);
    });

    receptors.forEach((receptor, lane) => {
      const label = receptor.querySelector('span');
      const changed = laneKeys[lane] !== DEFAULT_LANE_KEYS[lane];
      label.textContent = keyLabel(changed ? laneKeys[lane] : DEFAULT_LANE_KEYS[lane]);
      receptor.classList.toggle('custom-key', changed);
      receptor.setAttribute('aria-label', `${LANE_NAMES[lane]}: tecla ${keyLabel(laneKeys[lane])}`);
    });
  }

  /* ==========================================================================
     7. SONIDO DE ACIERTO, FALLO E IMPULSO
     ========================================================================== */

  // Efectos de fallo: se elige uno al azar sin repetir el que sonó en el fallo anterior.
  const FAIL_SOUND_FILES = [
    'SoundEffects/Fallo1.wav',
    'SoundEffects/Fallo2.wav',
    'SoundEffects/Fallo3.mp3',
    'SoundEffects/Fallo4.wav',
    'SoundEffects/Fallo5.wav',
  ];
  const FAIL_SOUND_VOLUME_GAIN = 2;
  const failSounds = FAIL_SOUND_FILES.map(src => {
    const audio = new Audio(src);
    audio.preload = 'auto';
    return audio;
  });
  let lastFailSoundIndex = -1;

  // Reproduce un efecto de fallo distinto al anterior con el volumen de efectos actual.
  function playRandomFailSound() {
    if (!failSounds.length || feedbackVolume <= 0) return;

    const options = failSounds
      .map((sound, index) => index)
      .filter(index => index !== lastFailSoundIndex);
    const index = options[Math.floor(Math.random() * options.length)];
    const sound = failSounds[index];
    lastFailSoundIndex = index;

    try {
      sound.currentTime = 0;
    } catch (error) {}
    try {
      sound.volume = Math.min(1, feedbackVolume * FAIL_SOUND_VOLUME_GAIN);
      const playback = sound.play();
      if (playback && typeof playback.catch === 'function') playback.catch(() => {});
    } catch (error) {}
  }

  // Sonido al activar el impulso (Espacio).
  const boostSound = new Audio('SoundEffects/Potenciadora.wav');
  boostSound.preload = 'auto';
  const BOOST_SOUND_VOLUME_GAIN = 4;

  // Reproduce el sonido de activación del impulso con el volumen de efectos actual.
  function playBoostSound() {
    try {
      boostSound.currentTime = 0;
    } catch (error) {}
    try {
      boostSound.volume = Math.min(1, feedbackVolume * BOOST_SOUND_VOLUME_GAIN);
      const playback = boostSound.play();
      if (playback && typeof playback.catch === 'function') playback.catch(() => {});
    } catch (error) {}
  }

  // Prepara un único oscilador reutilizable (no reproduce música).
  function prepareFeedbackAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      if (!feedbackAudioContext) {
        feedbackAudioContext = new AudioContextClass();
        feedbackOscillator = feedbackAudioContext.createOscillator();
        feedbackGain = feedbackAudioContext.createGain();
        feedbackOscillator.type = 'sine';
        feedbackGain.gain.value = 0;
        feedbackOscillator.connect(feedbackGain);
        feedbackGain.connect(feedbackAudioContext.destination);
        feedbackOscillator.start();
      }
      if (feedbackAudioContext.state === 'suspended') feedbackAudioContext.resume().catch(() => {});
    } catch (error) {
      feedbackAudioContext = null;
      feedbackOscillator = null;
      feedbackGain = null;
    }
  }

  // Tono corto: agudo si aciertas, grave si fallas.
  function playFeedbackTone(success) {
    if (!feedbackAudioContext || !feedbackOscillator || !feedbackGain || feedbackVolume <= 0) return;
    const now = feedbackAudioContext.currentTime;
    const gain = feedbackGain.gain;
    feedbackOscillator.frequency.setValueAtTime(success ? 660 : 190, now);
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(0.0001, now);
    gain.exponentialRampToValueAtTime(feedbackVolume * 0.035, now + 0.012);
    gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
  }

  /* ==========================================================================
     8. NOTAS Y MAPAS
     ========================================================================== */

  // Crea los elementos de las notas a partir del mapa y calcula la ventana de acierto de cada una.
  function resetNotes() {
    notesBox.replaceChildren();
    notes = chart.notes.map((note, index) => {
      const element = document.createElement('div');
      const isBoost = Boolean(note.impulso ?? note.boost);
      const holdMs = Math.max(0, Number(note.duracionMs ?? note.holdMs ?? 0));
      element.className = `note${isBoost ? ' boost-note' : ''}${holdMs > 0 ? ' hold-note' : ''}`;
      element.hidden = true;
      element.style.setProperty('--note-color', LANE_COLORS[note.lane]);
      notesBox.appendChild(element);
      return {
        timeMs: Number(note.timeMs),
        lane: Number(note.lane),
        boost: isBoost,
        holdMs,
        holdUntil: 0,
        holding: false,
        element,
        hit: false,
        missed: false,
        id: index
      };
    }).sort((a, b) => a.timeMs - b.timeMs);

    notesByLane = [[], [], [], []];
    for (const note of notes) notesByLane[note.lane].push(note);

    // Cada dificultad tiene un margen base; notas cercanas reducen la ventana para distinguirlas.
    const difficultyWindow = getDifficultyConfig().hitWindowMs ?? HIT_WINDOW_MS;
    for (const laneNotes of notesByLane) {
      for (let index = 0; index < laneNotes.length; index++) {
        const note = laneNotes[index];
        const previousGap = index > 0 ? note.timeMs - laneNotes[index - 1].timeMs : Infinity;
        const nextGap = index + 1 < laneNotes.length ? laneNotes[index + 1].timeMs - note.timeMs : Infinity;
        const nearestGap = Math.min(previousGap, nextGap);
        note.hitWindowMs = Number.isFinite(nearestGap)
          ? Math.max(8, Math.min(difficultyWindow, Math.floor(nearestGap / 2) - 5))
          : difficultyWindow;
      }
    }
  }

  // Parámetros de la dificultad elegida en el selector (normal si el valor no existe).
  function getDifficultyConfig() {
    return DIFFICULTIES[difficultySelect.value] || DIFFICULTIES.normal;
  }

  // Modo práctica: genera una cantidad y una separación de notas según la dificultad.
  function createPracticeChart() {
    const difficulty = getDifficultyConfig();
    const practiceNotes = [];
    let timeMs = 1200;
    let previousLane = -1;
    for (let index = 0; index < difficulty.practiceCount; index++) {
      timeMs += difficulty.practiceMinGapMs + Math.floor(Math.random() * (difficulty.practiceMaxGapMs - difficulty.practiceMinGapMs + 1));
      let lane = Math.floor(Math.random() * 4);
      if (lane === previousLane) lane = (lane + 1 + Math.floor(Math.random() * 3)) % 4;
      practiceNotes.push({timeMs, lane}); // solo pulsaciones simples, sin notas sostenidas
      previousLane = lane;
    }
    return {offsetMs: 0, notes: practiceNotes};
  }

  // En dificultades menores quita notas muy pegadas (las especiales y sostenidas siempre se conservan).
  function applyDifficulty(sourceChart) {
    const minGapMs = getDifficultyConfig().minGapMs;
    if (!minGapMs) return {...sourceChart, notes: [...sourceChart.notes]};

    let lastKeptTime = -Infinity;
    const notesForLevel = sourceChart.notes.filter(note => {
      const special = note.boost || note.holdMs > 0;
      if (special || note.timeMs - lastKeptTime >= minGapMs) {
        lastKeptTime = note.timeMs;
        return true;
      }
      return false;
    });
    return {...sourceChart, notes: notesForLevel};
  }

  // Lee un JSON (campos en español o inglés), lo valida y devuelve un mapa listo para usar.
  function parseChart(parsed) {
    const list = parsed.notas ?? parsed.notes;
    const timeOf = note => note.tiempoMs ?? note.timeMs;
    const laneOf = note => note.carril ?? note.lane;

    const invalid = !Array.isArray(list) || list.some(note =>
      !Number.isFinite(+timeOf(note)) || !Number.isInteger(+laneOf(note)) ||
      +laneOf(note) < 0 || +laneOf(note) > 3
    );
    if (invalid) throw new Error('Formato de notas incorrecto');

    return {
      offsetMs: Number(parsed.desfaseMs ?? parsed.offsetMs ?? DEFAULT_CHART.offsetMs),
      notes: list.map(note => ({
        timeMs: Number(timeOf(note)),
        lane: Number(laneOf(note)),
        boost: Boolean(note.impulso ?? note.boost),
        holdMs: Math.max(0, Number(note.duracionMs ?? note.holdMs ?? 0))
      }))
    };
  }

  /* ==========================================================================
     9. IMPULSO (energía)
     ========================================================================== */

  // Suma poco a poco la energía de las gemas especiales y, con el impulso activo, la va gastando.
  function advanceEnergy(time) {
    const charging = [];
    for (const charge of pendingEnergy) {
      const elapsed = Math.min(SPECIAL_CHARGE_DURATION_MS, Math.max(0, time - charge.startedAt));
      const addedTime = elapsed - charge.appliedMs;
      if (addedTime > 0) energy = Math.min(100, energy + charge.amount * addedTime / SPECIAL_CHARGE_DURATION_MS);
      charge.appliedMs = elapsed;
      if (elapsed < SPECIAL_CHARGE_DURATION_MS) charging.push(charge);
    }
    pendingEnergy = charging;

    if (boostActiveUntil >= 0) {
      const elapsed = Math.max(0, time - boostLastTickAt);
      energy = Math.max(0, energy - elapsed * 100 / BOOST_DURATION_MS);
      if (energy <= 0.001) {
        energy = 0;
        boostActiveUntil = -1;
        boostLastTickAt = -1;
        stage.classList.remove('boost-active');
        setFeedback('IMPULSO TERMINADO');
        updateScore(time);
      } else {
        boostActiveUntil = time + energy / 100 * BOOST_DURATION_MS;
        boostLastTickAt = time;
      }
    }
  }

  // Activa el impulso (tecla Espacio): necesita al menos 25% y dura según la energía acumulada.
  function activateBoost() {
    const time = songClock();
    if (!running || time < boostActiveUntil) return;
    if (energy < BOOST_COST) {
      setFeedback('NECESITAS 25% DE IMPULSO', '#ffd65a');
      return;
    }
    boostActiveUntil = time + energy / 100 * BOOST_DURATION_MS;
    boostLastTickAt = time;
    stage.classList.add('boost-active');
    updateBoostUI();
    updateScore(time);
    setFeedback('¡IMPULSO ACTIVADO!', '#ffd65a');
    playBoostSound();
  }

  // Resetea todo lo relacionado con el impulso.
  function clearBoostState() {
    energy = 0;
    pendingEnergy = [];
    boostActiveUntil = -1;
    boostLastTickAt = -1;
    stage.classList.remove('boost-active');
  }

  /* ==========================================================================
     10. ACIERTOS, FALLOS Y DESEMPEÑO
     ========================================================================== */

  // Un acierto recupera desempeño según su precisión, sin superar el máximo.
  function recoverPerformance(amount) {
    playerPerformance = Math.min(MAX_PERFORMANCE, playerPerformance + amount);
    updatePerformance();
  }

  // Cuenta un acierto: sube combo y estadísticas (la práctica no guarda en el perfil).
  function registerHit() {
    combo++;
    bestCombo = Math.max(bestCombo, combo);
    hits++;
    if (!isPracticeMode()) {
      playerProfile.totalHits++;
      playerProfile.bestCombo = Math.max(playerProfile.bestCombo, bestCombo);
    }
  }

  // Fallo (tecla sin nota, nota omitida o sostenida rota): quita combo, puntos y desempeño; con 0 hay derrota.
  function registerMiss(time, feedbackText = 'FALLO') {
    if (!running) return;
    misses++;
    if (!isPracticeMode()) playerProfile.totalMisses++;
    combo = 0;
    score = Math.max(0, score - 25);
    playerPerformance = Math.max(0, playerPerformance - MISS_PERFORMANCE_PENALTY);
    updatePerformance();
    updateScore(time);
    setFeedback(feedbackText, '#ff687e');
    playRandomFailSound();
    if (playerPerformance <= 0) finishLevel('defeat');
  }

  /* ==========================================================================
     11. CONTROL DE PARTIDA
     ========================================================================== */

  // Si el navegador bloquea la reproducción automática, pide un clic para activar el audio.
  function showAudioStartPrompt() {
    if (!running) return;
    countdownToken++;
    clearTimeout(countdownTimer);
    countdownActive = false;
    countdownScreen.hidden = true;
    songAudio.muted = countdownWasMuted;
    running = false;
    document.body.classList.remove('game-running');
    preRoll = false;
    pausedAt = 0;
    songStarted = false;
    songAudio.pause();
    message.classList.remove('results', 'defeat');
    message.classList.add('audio-prompt');
    message.innerHTML = '<span>EL NAVEGADOR ESPERA TU CLIC PARA REPRODUCIR</span><br><button id="retryAudioButton" type="button">▶ ESCUCHAR Y EMPEZAR</button>';
    message.hidden = false;
    message.querySelector('#retryAudioButton').addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      start({allowSilentFallback:true});
    }, {once:true});
    message.querySelector('#retryAudioButton').focus();
    setFeedback('PULSA PARA ACTIVAR LA CANCIÓN', '#ffd65a');
  }

  // Empieza una ronda: reinicia puntos, impulso y notas; en historia arranca la canción.
  function start({allowSilentFallback = false} = {}) {
    if (running || countdownActive) return;
    clearTimeout(resultScreenTimer);
    resultScreenTimer = 0;
    document.body.classList.remove('level-finished');
    const musicRound = true;
    clearBoostState();
    heldLaneKeys.clear();
    songAudio.pause();
    songStarted = false;
    preRoll = false;
    preRollStartedAt = performance.now();
    startedAt = preRollStartedAt;
    pausedAt = 0;
    running = false;
    document.body.classList.remove('game-running');
    score = 0;
    combo = 0;
    bestCombo = 0;
    hits = 0;
    misses = 0;
    playerPerformance = MAX_PERFORMANCE;
    updateScore(-leadMs);
    updatePerformance();
    resetNotes();
    updateSongProgress(0);
    updateBoostUI();
    clearLaneResults();
    concertResultScreen.hidden = true;
    concertResultScreen.onclick = null;
    message.classList.remove('results', 'defeat', 'audio-prompt');
    message.hidden = true;
    setFeedback(musicRound ? 'PREPÁRATE' : 'PREPÁRATE');

    const beginPlaying = silentFallback => {
      countdownScreen.hidden = true;
      countdownActive = false;
      running = true;
      document.body.classList.add('game-running');
      startedAt = performance.now();
      if (musicRound && !silentFallback) {
        try { songAudio.currentTime = 0; } catch (error) {}
        songAudio.muted = countdownWasMuted;
        songStarted = true;
      } else if (musicRound) {
        songAudio.pause();
        songAudio.muted = countdownWasMuted;
        songStarted = false;
        setFeedback('JUGANDO SIN AUDIO', '#ffd65a');
      } else {
        songStarted = false;
      }
      setFeedback(silentFallback ? 'JUGANDO SIN AUDIO' : '¡A JUGAR!', silentFallback ? '#ffd65a' : undefined);
    };

    if (!musicRound) {
      countdownScreen.hidden = true;
      beginPlaying(false);
      return;
    }

    countdownActive = true;
    const token = ++countdownToken;
    let countdownFinished = false;
    let audioReady = false;
    let silentFallback = false;
    countdownWasMuted = songAudio.muted;
    countdownScreen.hidden = false;
    countdownNumber.textContent = '3';
    setFeedback('PREPÁRATE');

    const finishWhenReady = () => {
      if (token !== countdownToken || !countdownFinished || !audioReady) return;
      beginPlaying(silentFallback);
    };
    const countNext = number => {
      if (token !== countdownToken) return;
      if (number > 1) {
        countdownTimer = window.setTimeout(() => {
          countdownNumber.textContent = String(number - 1);
          countNext(number - 1);
        }, 1000);
      } else {
        countdownTimer = window.setTimeout(() => {
          countdownFinished = true;
          finishWhenReady();
        }, 1000);
      }
    };
    countNext(3);

    // Inicia el audio silenciado desde el gesto de usuario para evitar que el navegador
    // bloquee la reproducción al terminar los tres segundos de cuenta regresiva.
    try {
      songAudio.currentTime = 0;
      songAudio.muted = true;
      const playback = songAudio.play();
      Promise.resolve(playback).then(() => {
        if (token !== countdownToken) return;
        audioReady = true;
        finishWhenReady();
      }).catch(error => {
        if (token !== countdownToken) return;
        console.warn('No se pudo reproducir la canción:', error);
        if (allowSilentFallback) {
          audioReady = true;
          silentFallback = true;
          finishWhenReady();
        } else {
          running = true;
          showAudioStartPrompt();
        }
      });
    } catch (error) {
      console.warn('No se pudo reproducir la canción:', error);
      if (allowSilentFallback) {
        audioReady = true;
        silentFallback = true;
        finishWhenReady();
      } else {
        running = true;
        showAudioStartPrompt();
      }
    }
  }

  // Detiene la partida y deja todo en su estado inicial.
  function reset() {
    clearTimeout(resultScreenTimer);
    resultScreenTimer = 0;
    countdownToken++;
    clearTimeout(countdownTimer);
    countdownActive = false;
    countdownScreen.hidden = true;
    songAudio.muted = countdownWasMuted;
    storyCampaignActive = false;
    storyStageIndex = -1;
    galleryLevelActive = false;
    stage.removeAttribute('data-scenario');
    document.body.removeAttribute('data-scenario');
    running = false;
    document.body.classList.remove('game-running');
    document.body.classList.remove('level-finished');
    stopLevelMusic();
    preRoll = false;
    songStarted = false;
    songAudio.pause();
    try { songAudio.currentTime = 0; } catch (error) {}
    pausedAt = 0;
    score = 0;
    combo = 0;
    bestCombo = 0;
    hits = 0;
    misses = 0;
    playerPerformance = MAX_PERFORMANCE;
    clearBoostState();
    heldLaneKeys.clear();
    updateScore(0);
    updatePerformance();
    clockEl.textContent = '00:00';
    resetNotes();
    updateBoostUI();
    clearLaneResults();
    updateSongProgress(0);
    message.textContent = '';
    concertResultScreen.hidden = true;
    concertResultScreen.onclick = null;
    message.classList.remove('results', 'defeat', 'audio-prompt');
    message.hidden = true;
    setFeedback('LISTO');
  }

  // Guarda la partida en el perfil y el ranking, y ajusta la popularidad (no se usa en práctica).
  function saveRunToProfile(outcome,accuracy,addLeaderboard=true,recordScore=score,recordCombo=bestCombo){
    if(addLeaderboard){let name='Jugador';try{name=localStorage.getItem(PLAYER_NAME_KEY)||name;}catch(error){}
      playerLeaderboard.push({name,score:Math.max(0,recordScore),accuracy,bestCombo:recordCombo,date:new Date().toLocaleDateString('es-MX')});
      playerLeaderboard.sort((a,b)=>Number(b.score)-Number(a.score));playerLeaderboard=playerLeaderboard.slice(0,10);
    }

    playerProfile.gamesPlayed++;
    playerProfile.totalScore += Math.max(0, score);
    playerProfile.lastScore = score;
    playerProfile.lastAccuracy = accuracy;
    playerProfile.lastPerformance = playerPerformance;
    playerProfile.performanceSum += playerPerformance;
    playerProfile.performanceRuns++;
    playerProfile.bestCombo = Math.max(playerProfile.bestCombo, bestCombo);
    if (outcome !== 'defeat') playerProfile.levelsCompleted++;

    // Popularidad: precisión (40%), puntuación normalizada (30%), mejor combo (20%) y desempeño (10%).
    // La referencia de 600 puntos por nota representa el valor de un acierto con multiplicador x4;
    // se normaliza por cantidad de notas para que canciones de distinta duración sean comparables.
    const chartNoteCount = Math.max(1, Number(chart?.notes?.length) || 0);
    const scoreRating = Math.min(100, Math.max(0, score) / (chartNoteCount * 600) * 100);
    const comboRating = Math.min(100, bestCombo / chartNoteCount * 100);
    const rating = accuracy * 0.4 + scoreRating * 0.3 + comboRating * 0.2 + playerPerformance * 0.1;
    const ratingChange = Math.round((rating - 50) / 10);
    // Una derrota siempre resta popularidad; un buen rendimiento reduce el tamaño de la pérdida.
    const popularityChange = outcome === 'defeat' ? Math.min(-1, ratingChange) : ratingChange;
    playerProfile.popularity = Math.max(0, Math.min(100, playerProfile.popularity + popularityChange));

    updateProfileUI();
    savePlayerProfile(true);
  }

  // Enlaza el final de una canción con el siguiente paso de la historia después
  // del fundido a negro, sin pantallas ni menús intermedios.
  function dispatchStoryAfterFade(eventName, detail = null) {
    document.body.classList.add('story-transition');
    window.setTimeout(() => {
      document.dispatchEvent(detail ? new CustomEvent(eventName, {detail}) : new Event(eventName));
    }, 650);
  }

  // Sale de un nivel iniciado desde la galería y devuelve el control al menú.
  function finishGalleryLevel() {
    message.hidden = true;
    concertResultScreen.hidden = true;
    reset();
    document.dispatchEvent(new Event('rhythm:gallery-exit'));
  }

  // Muestra resultados asociados al concierto actual; el tutorial no usa esta pantalla.
  function showResults(outcome, accuracy, grade) {
    const isCampaignConcert = storyCampaignActive && storyStageIndex > 0;
    const passed = outcome !== 'defeat' && (!isCampaignConcert || playerPerformance >= 70 || accuracy >= 80);
    const currentStage = storyCampaignActive ? storyPlaylist[storyStageIndex] : null;
    message.dataset.resultStage = currentStage?.scenario || 'standalone';
    message.dataset.resultOutcome = passed ? 'victory' : 'defeat';
    message.classList.add('results');
    message.classList.toggle('defeat', !passed);
    const title = isCampaignConcert ? (passed ? 'VICTORIA' : 'DERROTA') : (outcome === 'defeat' ? 'DERROTA' : 'NIVEL COMPLETADO');
    const reason = !passed ? (outcome !== 'defeat' ? 'SE REQUIERE 70% DE DESEMPEÑO O 80% DE PRECISIÓN' : 'DESEMPEÑO AGOTADO') : '';
    const nextStageIndex = storyCampaignActive && storyStageIndex + 1 < storyPlaylist.length ? storyStageIndex + 1 : -1;
    const menuButton = '<br><button id="menuReturnButton" class="replay-level-button" type="button">MENÚ</button>';
    const resultAction = galleryLevelActive
      ? menuButton
      : !storyCampaignActive
      ? `<button id="replayLevelButton" class="replay-level-button" type="button">↻ REPETIR PARTIDA</button>${menuButton}`
      : passed
        ? `<small class="continue-hint">HAZ CLIC PARA CONTINUAR</small>${menuButton}`
        : `<small class="continue-hint">ELIGE CÓMO CONTINUAR</small><button id="retryConcertButton" class="replay-level-button" type="button">↻ REPETIR CONCIERTO</button><button id="restartStoryButton" class="replay-level-button" type="button">↶ VOLVER AL PRIMER CONCIERTO</button>${menuButton}`;
    const resultRows = [
      ['PUNTUACIÓN FINAL', score],
      ['RANGO', grade],
      ['PRECISIÓN', `${accuracy}%`],
      ['DESEMPEÑO', `${playerPerformance}%`],
      ['ACIERTOS', hits],
      ['ERRORES', misses],
      ['MEJOR COMBO', bestCombo]
    ].map(([label, value]) => `<tr><th scope="row">${label}</th><td>${value}</td></tr>`).join('');
    message.innerHTML = `<h2 class="result-title">${title}</h2><div class="result-summary-panel">${reason ? `<p class="result-reason">${reason}</p>` : ''}<table class="result-score-table"><tbody>${resultRows}</tbody></table><div class="result-summary-actions">${resultAction}</div></div>`;
    message.hidden = false;
    const resultArt = {
      1: {victory:'Victoria1erNivel.jpeg', defeat:'Derrota1erNivel.jpeg'},
      2: {victory:'Victoria2doNivel.jpeg', defeat:'Derrota2doNivel.jpeg'},
      3: {victory:'Victoria3erNivel.jpeg', defeat:'Derrota3erNivel.jpeg'}
    };
    const resultImageFile = isCampaignConcert ? resultArt[storyStageIndex]?.[passed ? 'victory' : 'defeat'] : null;
    clearTimeout(resultScreenTimer);
    resultScreenTimer = 0;
    if (resultImageFile) {
      concertResultImage.src = new URL(`./ART/Pantallas/${resultImageFile}`, window.location.href).href;
      concertResultImage.alt = `${passed ? 'Victoria' : 'Derrota'} del concierto ${storyStageIndex}`;
      concertResultScreen.hidden = false;
      concertResultScreen.onclick = null;
      message.hidden = true;
      resultScreenTimer = window.setTimeout(() => {
        message.hidden = false;
        resultScreenTimer = 0;
      }, 3000);
    } else {
      concertResultScreen.hidden = true;
      concertResultScreen.onclick = null;
    }
    const menuButtonEl = message.querySelector('#menuReturnButton');
    if (menuButtonEl) menuButtonEl.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); finishGalleryLevel(); }, {once:true});
    if (!storyCampaignActive) {
      message.querySelector('#replayLevelButton').addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); start(); }, {once:true});
      message.style.cursor = '';
      setFeedback(outcome === 'defeat' ? 'DERROTA · DESEMPEÑO AGOTADO' : 'NIVEL COMPLETADO', outcome === 'defeat' ? '#ff687e' : undefined);
      return;
    }
    if (galleryLevelActive) {
      message.style.cursor = 'default';
      setFeedback(outcome === 'defeat' ? 'DERROTA' : 'NIVEL COMPLETADO', outcome === 'defeat' ? '#ff687e' : undefined);
      return;
    }
    if (!passed) {
      message.style.cursor = 'default';
      message.querySelector('#retryConcertButton').addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); startStoryCampaignStage(storyStageIndex); }, {once:true});
      message.querySelector('#restartStoryButton').addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); startStoryCampaignStage(1); }, {once:true});
      setFeedback(isCampaignConcert && outcome !== 'defeat' ? 'CONCIERTO NO SUPERADO · REQUIERE 70% DE DESEMPEÑO O 80% DE PRECISIÓN' : 'CONCIERTO NO SUPERADO', '#ff687e');
      return;
    }
    message.style.cursor = 'pointer';
    message.addEventListener('click', () => {
      // La capa de ilustración está por encima del menú; ocultarla antes del fundido
      // permite que el cómic siguiente se vea y no quede tapado por el resultado.
      message.hidden = true;
      concertResultScreen.hidden = true;
      if (nextStageIndex >= 0) dispatchStoryAfterFade('rhythm:comic', {nextStage:nextStageIndex});
      else dispatchStoryAfterFade('rhythm:comic:final');
    }, {once:true});
    setFeedback(storyStageIndex === 0 ? 'TUTORIAL COMPLETADO' : 'CONCIERTO COMPLETADO');
  }

  // Termina la partida: detiene todo, calcula precisión y rango, guarda y muestra resultados.
  function finishLevel(outcome = 'victory') {
    if (!running) return;
    document.body.classList.add('level-finished');
    pausedAt = chartTime();
    updateSongProgress(pausedAt);
    running = false;
    document.body.classList.remove('game-running');
    preRoll = false;
    songAudio.pause();
    songStarted = false;
    heldLaneKeys.clear();
    clearBoostState();
    updateBoostUI();

    const attempts = hits + misses;
    const accuracy = attempts ? Math.round(hits / attempts * 100) : 0;
    const grade = accuracy >= 95 ? 'S' : accuracy >= 85 ? 'A' : accuracy >= 70 ? 'B' : accuracy >= 50 ? 'C' : 'D';

    updateScore(pausedAt);
    if(storyCampaignActive){
      const isCampaignConcert=storyStageIndex>0;
      const passed=outcome!=='defeat'&&(!isCampaignConcert||playerPerformance>=70||accuracy>=80);
      saveRunToProfile(passed?outcome:'defeat',accuracy,false);
      if(passed){
        campaignRun.score+=Math.max(0,score);campaignRun.hits+=hits;campaignRun.misses+=misses;campaignRun.bestCombo=Math.max(campaignRun.bestCombo,bestCombo);
        if(storyStageIndex===storyPlaylist.length-1){
          const totalAttempts=campaignRun.hits+campaignRun.misses,totalAccuracy=totalAttempts?Math.round(campaignRun.hits/totalAttempts*100):0;
          let playerName='Jugador';try{playerName=localStorage.getItem(PLAYER_NAME_KEY)||playerName;}catch(error){}
          playerLeaderboard.push({name:playerName,score:campaignRun.score,accuracy:totalAccuracy,bestCombo:campaignRun.bestCombo,date:new Date().toLocaleDateString('es-MX')});
          playerLeaderboard.sort((a,b)=>Number(b.score)-Number(a.score));playerLeaderboard=playerLeaderboard.slice(0,10);
          updateProfileUI();savePlayerProfile(true);
        }
      }
    }else if(!isPracticeMode())saveRunToProfile(outcome,accuracy);

    // El tutorial introductorio siempre avanza al cómic y al primer concierto.
    if (storyCampaignActive && storyStageIndex === 0 && !galleryLevelActive) {
      message.hidden = true;
      message.textContent = '';
      message.classList.remove('results', 'defeat', 'audio-prompt');
      dispatchStoryAfterFade('rhythm:comic', {nextStage:1});
      return;
    }
    showResults(outcome, accuracy, grade);
  }
  /* ==========================================================================
     12. NOTAS SOSTENIDAS
     ========================================================================== */

  // Completa una nota sostenida: suma puntos (y energía si es especial).
  function finishHold(note, time) {
    note.holding = false;
    note.hit = true;
    note.element.remove();
    registerHit();
    score += 200 * currentMultiplier(time);
    recoverPerformance(PERFORMANCE_RECOVERY.hold);
    if (note.boost) pendingEnergy.push({startedAt: time, appliedMs: 0, amount: SPECIAL_CHARGE_AMOUNT});
    updateScore(time);
    updateBoostUI();
    showJudgement('EXCELENTE', '#50e7f2');
    showLaneResult(note.lane, 'EXCELENTE', '#50e7f2');
    setFeedback('¡NOTA SOSTENIDA!');
    playFeedbackTone(true);
  }

  // Soltar la tecla antes de tiempo rompe la nota y cuenta como fallo.
  function failHold(note, time) {
    note.holding = false;
    note.missed = true;
    note.element.remove();
    registerMiss(time, 'SOLTASTE LA TECLA ANTES DE TIEMPO');
    flashReceptor(note.lane, true);
    showJudgement('FALLO', '#ff687e');
    showLaneResult(note.lane, 'FALLO', '#ff687e');
  }

  /* ==========================================================================
     13. GOLPES
     ========================================================================== */

  // Califica el golpe según el error de tiempo (menos error = más puntos y más desempeño).
  function getJudgement(timingError, hitWindowMs = HIT_WINDOW_MS) {
    const normalizedError = timingError * HIT_WINDOW_MS / hitWindowMs;
    if (normalizedError <= 35)  return {label:'EXCELENTE', points:150, recovery:PERFORMANCE_RECOVERY.excellent, color:'#a989ff'};
    if (normalizedError <= 75)  return {label:'BUENO',     points:120, recovery:PERFORMANCE_RECOVERY.good,      color:'#50e7f2'};
    if (normalizedError <= 115) return {label:'BIEN',      points:90,  recovery:PERFORMANCE_RECOVERY.okay,      color:'#ffd65a'};
    return {label:'MALO', points:50, recovery:PERFORMANCE_RECOVERY.poor, color:'#ff687e'};
  }

  // Ilumina un instante el receptor del carril pulsado.
  function flashReceptor(lane, missed = false) {
    const receptor = receptors[lane];
    receptor.classList.remove('active', 'missed');
    void receptor.offsetWidth;
    receptor.classList.toggle('missed', missed);
    receptor.classList.add('active');
    clearTimeout(receptorFlashTimers[lane]);
    receptorFlashTimers[lane] = setTimeout(() => {
      receptor.classList.remove('active', 'missed');
      receptorFlashTimers[lane] = 0;
    }, missed ? 260 : 180);
  }

  // Busca (con búsqueda binaria) la nota pendiente más cercana del carril dentro de su ventana de acierto.
  function findHitCandidate(lane, time) {
    let candidate = null;
    let timingError = Infinity;
    const laneNotes = notesByLane[lane];

    let low = 0;
    let high = laneNotes.length;
    const maxHitWindow = getDifficultyConfig().hitWindowMs ?? HIT_WINDOW_MS;
    const earliest = time - maxHitWindow;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (laneNotes[middle].timeMs < earliest) low = middle + 1;
      else high = middle;
    }

    for (let index = low; index < laneNotes.length; index++) {
      const note = laneNotes[index];
      if (note.timeMs > time + maxHitWindow) break;
      if (note.hit || note.missed) continue;
      const error = Math.abs(note.timeMs - time);
      const noteWindow = note.hitWindowMs ?? HIT_WINDOW_MS;
      if (error <= noteWindow && error < timingError) {
        candidate = note;
        timingError = error;
      }
    }
    return {candidate, timingError};
  }

  // Evalúa una pulsación: fallo, inicio de nota sostenida o acierto normal.
  function pressLane(lane) {
    if (!running) return;
    const time = songClock();
    const {candidate, timingError} = findHitCandidate(lane, time);

    flashReceptor(lane);

    // Fallo: no había nota al alcance.
    if (!candidate) {
      flashReceptor(lane, true);
      registerMiss(time);
      showJudgement('MALO', '#ff687e');
      showLaneResult(lane, 'FALLO', '#ff687e');
      return;
    }

    // Nota sostenida: empieza a contar mientras mantienes la tecla.
    if (candidate.holdMs > 0) {
      candidate.hit = true;
      candidate.holding = true;
      candidate.holdUntil = time + candidate.holdMs;
      candidate.element.classList.add('being-held');
      setFeedback('MANTÉN PRESIONADA LA TECLA', '#50e7f2');
      showJudgement('MANTÉN', '#50e7f2');
      showLaneResult(lane, 'MANTÉN', '#50e7f2');
      return;
    }

    // Nota normal: suma puntos según precisión y multiplicador de combo.
    candidate.hit = true;
    candidate.element.remove();
    registerHit();
    const multiplier = currentMultiplier(time);
    const judgement = getJudgement(timingError, candidate.hitWindowMs ?? HIT_WINDOW_MS);
    score += judgement.points * multiplier;
    recoverPerformance(judgement.recovery);
    if (candidate.boost) pendingEnergy.push({startedAt: time, appliedMs: 0, amount: SPECIAL_CHARGE_AMOUNT});
    updateScore(time);
    updateBoostUI();
    showJudgement(judgement.label, judgement.color);
    showLaneResult(lane, judgement.label, judgement.color);
    setFeedback(candidate.boost ? '¡GEMA ESPECIAL! +25% DE IMPULSO' : '¡ACIERTO!');
    playFeedbackTone(true);
  }

  /* ==========================================================================
     14. BUCLE DE ANIMACIÓN
     ========================================================================== */

  // Nota sostenida en curso: queda en la línea de golpe y su cola se acorta.
  function updateHeldNote(note, songTime, hitY, travel, height) {
    const remaining = note.holdUntil - songTime;
    if (!heldLaneKeys.has(note.lane)) { failHold(note, songTime); return; }
    if (remaining <= 0) { finishHold(note, songTime); return; }
    note.element.hidden = false;
    note.element.style.left = `${laneCenterAt(note.lane, hitY / height)}%`;
    note.element.style.top = `${hitY}px`;
    note.element.style.setProperty('--hold-length', `${Math.max(12, Math.min(travel, remaining / leadMs * travel))}px`);
  }

  // Nota que cae: la marca como fallada si pasó, o la coloca en la pista según su tiempo.
  function updateFallingNote(note, time, songTime, hitY, travel, height) {
    if (note.hit || note.missed) return;

    const untilHit = note.timeMs - (chart.offsetMs || 0) - time;
    if (untilHit < -(note.hitWindowMs ?? HIT_WINDOW_MS)) {
      note.missed = true;
      note.element.remove();
      registerMiss(songTime);
      flashReceptor(note.lane, true);
      showJudgement('MALO', '#ff687e');
      showLaneResult(note.lane, 'FALLO', '#ff687e');
      return;
    }

    note.element.hidden = untilHit > leadMs;
    if (note.element.hidden) return;

    // La nota se estrecha arriba y se alinea con su receptor al llegar abajo.
    const y = hitY - (untilHit / leadMs) * travel;
    note.element.style.left = `${laneCenterAt(note.lane, y / height)}%`;
    note.element.style.top = `${y}px`;
    if (note.holdMs > 0) {
      note.element.style.setProperty('--hold-length', `${Math.max(24, Math.min(travel, note.holdMs / leadMs * travel))}px`);
    }
  }

  // Se ejecuta en cada cuadro: avanza reloj, energía y notas, y termina el nivel cuando no quedan notas.
  function frame() {
    requestAnimationFrame(frame);
    if (!running) return;

    const time = chartTime();
    const songTime = time + (chart.offsetMs || 0);
    clockEl.textContent = formatTime(time);
    updateSongProgress(time);
    const activeStorySong = storyCampaignActive ? storyPlaylist[storyStageIndex] : null;
    if (songStarted && Number.isFinite(activeStorySong?.durationMs) && time >= activeStorySong.durationMs) {
      finishLevel('victory');
      return;
    }
    advanceEnergy(songTime);
    updateBoostUI();

    // Geometría de la pista: las notas entran al 40% de la altura y llegan a la línea de golpe.
    const height = stage.clientHeight;
    const stageRect = stage.getBoundingClientRect();
    // El marco se escala con transform: pasamos las medidas de pantalla a las
    // medidas internas de referencia para que las notas sigan en su sitio.
    const screenScale = height ? stageRect.height / height : 1;
    const receptorRect = receptors[0].getBoundingClientRect();
    const hitY = (receptorRect.top - stageRect.top + receptorRect.height / 2) / screenScale;
    const entryY = height * 0.4;
    const travel = hitY - entryY;

    for (const note of notes) {
      if (note.holding) updateHeldNote(note, songTime, hitY, travel, height);
      else updateFallingNote(note, time, songTime, hitY, travel, height);
      if (!running) break; // una derrota pudo terminar la partida a mitad del recorrido
    }

    if (!preRoll && (!storyCampaignActive || !songStarted) && notes.every(note => note.missed || (note.hit && !note.holding))) finishLevel();
  }

  /* ==========================================================================
     15. TECLADO
     ========================================================================== */

  // Captura la nueva tecla de un carril; Escape cancela y Espacio está reservado.
  function handleBinding(event) {
    event.preventDefault();

    if (event.key === 'Escape') {
      bindingLane = null;
      refreshKeyButtons();
      setFeedback('ASIGNACION CANCELADA');
      return;
    }
    if (event.code === 'Space') {
      setFeedback('ESPACIO ESTA RESERVADO PARA IMPULSO', '#ffd65a');
      return;
    }

    const newKey = normalizeKey(event.key);
    if (laneKeys.some((key, index) => key === newKey && index !== bindingLane)) {
      setFeedback('ESA TECLA YA ESTA ASIGNADA', '#ff687e');
      return;
    }

    laneKeys[bindingLane] = newKey;
    try { localStorage.setItem(LANE_KEYS_STORAGE_KEY, JSON.stringify(laneKeys)); } catch (error) {}
    bindingLane = null;
    refreshKeyButtons();
    setFeedback(`TECLA ASIGNADA: ${keyLabel(newKey)}`);
  }

  // Tecla presionada: asignación, impulso (Espacio) o golpe en un carril.
  function handleKeydown(event) {
    if(!running&&bindingLane===null)return;
    // Ignora la repetición automática del sistema al mantener una tecla.
    if (event.repeat) {
      const repeatedKey = normalizeKey(event.key);
      if (bindingLane !== null || event.code === 'Space' || laneKeys.includes(repeatedKey)) event.preventDefault();
      return;
    }

    if (bindingLane !== null) { handleBinding(event); return; }

    if (event.code === 'Space') {
      event.preventDefault();
      activateBoost();
      return;
    }

    const lane = laneKeys.indexOf(normalizeKey(event.key));
    if (lane !== -1) {
      event.preventDefault();
      heldLaneKeys.add(lane);
      pressLane(lane);
    }
  }

  // Tecla soltada: si había una nota sostenida, la completa o la rompe según el tiempo.
  function handleKeyup(event) {
    const lane = laneKeys.indexOf(normalizeKey(event.key));
    if (lane === -1) return;
    heldLaneKeys.delete(lane);

    const note = notes.find(item => item.holding && item.lane === lane);
    if (!note) return;

    const time = songClock();
    if (time >= note.holdUntil) finishHold(note, time);
    else failHold(note, time);
  }

  /* ==========================================================================
     16. CARGA DE MAPA Y CANCIÓN
     ========================================================================== */

  // Lee el JSON elegido por el jugador y lo usa como mapa.
  async function loadChart(file) {
    const version = ++chartLoadVersion;
    try {
      const parsedChart = parseChart(JSON.parse(await file.text()));
      if (version !== chartLoadVersion) return;
      chart = parsedChart;
      selectedChart = chart;
      customChartSelected = true;
      reset(); // ya reconstruye las notas
      setFeedback(`MAPA CARGADO: ${chart.notes.length} NOTAS`);
    } catch (error) {
      if (version === chartLoadVersion) {
        setFeedback('NO SE PUDO LEER EL MAPA', '#ff687e');
        console.error(error);
      }
    }
  }

  // Carga automáticamente el mapa JSON incluido para que Story Mode use sus notas.
  async function loadBundledChart() {
    const version = ++chartLoadVersion;
    try {
      const response = await fetch(new URL('./game-over-baby-chart.json', window.location.href));
      if (!response.ok) throw new Error(`No se pudo cargar el mapa (${response.status})`);
      const parsedChart = parseChart(await response.json());
      if (version !== chartLoadVersion) return;
      chart = parsedChart;
      selectedChart = parsedChart;
      resetNotes();
      setFeedback(`MAPA LISTO: ${parsedChart.notes.length} NOTAS`);
    } catch (error) {
      // El mapa de respaldo sigue disponible si se abre la página sin servidor local.
      console.warn('Se usará el mapa integrado de respaldo:', error);
    }
  }

  // Carga los mapas de historia conservando el orden definido en STORY_SONG_CONFIG.
  async function loadStoryPlaylist() {
    const loadedSongs = await Promise.all(STORY_SONG_CONFIG.map(async song => {
      const response = await fetch(new URL(`./${song.chart}`, window.location.href));
      if (!response.ok) throw new Error(`No se pudo cargar ${song.chart} (${response.status})`);
      const parsedChart = parseChart(await response.json());
      if (Number.isFinite(song.noteEndMs)) {
        parsedChart.notes = parsedChart.notes.filter(note => note.timeMs <= song.noteEndMs);
      }
      return {...song, chart:parsedChart};
    }));

    console.info('Orden de la historia:', loadedSongs.map(song => `${song.title} (${song.chart.notes.length} notas)`));
    return loadedSongs;
  }

  // Inicia la canción y el JSON de un escenario de la campaña.
  function startStoryCampaignStage(index) {
    const song = storyPlaylist[index];
    if (!song) return;
    storyCampaignActive = true;
    if(index===0)campaignRun={score:0,hits:0,misses:0,bestCombo:0};
    document.body.classList.remove('story-transition');
    storyStageIndex = index;
    chart = applyDifficulty(song.chart);
    stage.dataset.scenario = song.scenario;
    document.body.dataset.scenario = song.scenario;
    songAudio.pause();
    songAudio.src = new URL(`./${song.audio}`, window.location.href).href;
    songAudio.load();
    songName.textContent = `${song.title}.mp3`;
    updateSongProgress(0);
    start();
  }

  // Permite sustituir el MP3 incluido por un archivo local del jugador.
  function loadSongFile(file) {
    reset();
    customSongSelected = true;
    if (songObjectUrl) URL.revokeObjectURL(songObjectUrl);
    songObjectUrl = URL.createObjectURL(file);
    songAudio.src = songObjectUrl;
    songAudio.load();
    songName.textContent = file.name;
    updateSongProgress(0);
    setFeedback(`CANCIÓN CARGADA: ${file.name}`);
  }

  /* ==========================================================================
     17. OPCIONES GUARDADAS, EVENTOS Y ARRANQUE
     ========================================================================== */

  // Lee un volumen guardado (0 a 100); devuelve NaN si no hay ninguno.
  function readSavedVolume(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? NaN : Number(raw);
    } catch (error) { return NaN; }
  }

  // Conecta un deslizador de volumen: restaura su valor guardado y guarda cada cambio.
  function setupVolumeSlider(slider, output, storageKey, apply) {
    const saved = readSavedVolume(storageKey);
    if (Number.isFinite(saved) && saved >= 0 && saved <= 100) slider.value = String(saved);
    apply(Number(slider.value) / 100);
    output.value = `${slider.value}%`;

    slider.addEventListener('input', event => {
      apply(Number(event.target.value) / 100);
      output.value = `${event.target.value}%`;
      try { localStorage.setItem(storageKey, event.target.value); } catch (error) {}
    });
  }

  // Volumen de efectos (tonos de acierto y fallo) y de la música.
  function setupVolume() {
    setupVolumeSlider(volumeControl, volumeValue, EFFECTS_VOLUME_KEY, value => { feedbackVolume = value; });
    setupVolumeSlider(musicVolume, musicVolumeValue, MUSIC_VOLUME_KEY, value => { songAudio.volume = value; });
  }

  // Restaura teclas y dificultad guardadas entre sesiones.
  function loadSavedOptions() {
    try {
      const savedKeys = JSON.parse(localStorage.getItem(LANE_KEYS_STORAGE_KEY) || 'null');
      if (Array.isArray(savedKeys) && savedKeys.length === 4 && savedKeys.every(key => typeof key === 'string') && new Set(savedKeys).size === 4) {
        laneKeys = savedKeys;
      }
      const savedDifficulty = localStorage.getItem(DIFFICULTY_STORAGE_KEY);
      if (savedDifficulty && DIFFICULTIES[savedDifficulty]) difficultySelect.value = savedDifficulty;
    } catch (error) {}
  }

  function bindEvents() {
    window.addEventListener('pagehide', () => savePlayerProfile(true));
    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('keyup', handleKeyup);

    // Botones de configuración: esperar una tecla o restaurar las flechas.
    document.querySelectorAll('.key-bind').forEach(button => button.addEventListener('click', () => {
      bindingLane = Number(button.dataset.bindLane);
      refreshKeyButtons();
      setFeedback(`PULSA UNA TECLA PARA ${LANE_NAMES[bindingLane].toUpperCase()}`, '#ffd65a');
    }));
    $('#defaultKeys').addEventListener('click', () => {
      laneKeys = [...DEFAULT_LANE_KEYS];
      try { localStorage.setItem(LANE_KEYS_STORAGE_KEY, JSON.stringify(laneKeys)); } catch (error) {}
      bindingLane = null;
      refreshKeyButtons();
      setFeedback('FLECHAS RESTAURADAS');
    });

    // La dificultad ajusta a la vez la caída, la densidad del mapa y la práctica.
    difficultySelect.addEventListener('change', () => {
      leadMs = getDifficultyConfig().leadMs;
      try { localStorage.setItem(DIFFICULTY_STORAGE_KEY, difficultySelect.value); } catch (error) {}
    });
    $('#resetButton').addEventListener('click', reset);

    // Eventos que dispara el menú: historia, práctica y salir.
    document.addEventListener('rhythm:start', () => {
      leadMs = getDifficultyConfig().leadMs;
      prepareFeedbackAudio();
      const startSingleSong = () => {
        storyCampaignActive = false;
        storyStageIndex = -1;
        stage.removeAttribute('data-scenario');
        document.body.removeAttribute('data-scenario');
        chart = applyDifficulty(selectedChart);
        start();
      };

      // Los archivos cargados desde Opciones conservan el modo de canción única.
      if (customSongSelected || customChartSelected) {
        startSingleSong();
        return;
      }

      storyPlaylistReady.then(playlist => {
        if (customSongSelected || customChartSelected) startSingleSong();
        else if (playlist.length) startStoryCampaignStage(0);
        else startSingleSong();
      });
    });
    document.addEventListener('rhythm:next-stage', () => {
      const nextIndex = storyStageIndex + 1;
      if (nextIndex >= 0 && nextIndex < storyPlaylist.length) startStoryCampaignStage(nextIndex);
    });
    document.addEventListener('rhythm:gallery-level', event => {
      galleryLevelActive = true;
      campaignRun = {score:0,hits:0,misses:0,bestCombo:0};
      startStoryCampaignStage(event.detail?.index || 0);
    });
    document.addEventListener('rhythm:practice', () => {
      leadMs = getDifficultyConfig().leadMs;
      storyCampaignActive = false;
      storyStageIndex = -1;
      chart = createPracticeChart();
      prepareFeedbackAudio();
      start();
    });
    document.addEventListener('rhythm:stop', () => {
      chart = selectedChart;
      reset();
    });

    // Cargar un mapa JSON o una canción propia.
    $('#chartFile').addEventListener('change', event => {
      const file = event.target.files[0];
      if (file) loadChart(file);
    });
    songFileInput.addEventListener('change', event => {
      const file = event.target.files[0];
      if (file) loadSongFile(file);
    });

    // Al terminar la canción, termina el nivel.
    songAudio.addEventListener('ended', () => { if (running) finishLevel('victory'); });
  }

  // Prepara progreso, opciones, mapa, marcadores y bucle al abrir la página.
  function init() {
    levelMusic.volume = 0.6;
    loadStoredProgress();
    loadSavedOptions();
    leadMs = getDifficultyConfig().leadMs;
    storyPlaylistReady = loadStoryPlaylist().then(playlist => {
      storyPlaylist = playlist;
      return playlist;
    }).catch(error => {
      storyPlaylist = [];
      console.warn('No se pudo cargar la campaña; Story Mode usará una sola canción:', error);
      return [];
    });
    setupVolume();
    bindEvents();
    refreshKeyButtons();
    resetNotes();
    updateScore(0);
    updateBoostUI();
    requestAnimationFrame(frame);
    loadBundledChart();
  }

  init();
})();
