import React, { useState, useEffect, useRef, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';

// --- 內建圖示 (完全獨立不依賴外部套件) ---
const Mic = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>;
const MicOff = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="2" x2="22" y1="2" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><line x1="12" x2="12" y1="19" y2="22"/></svg>;
const Circle = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/></svg>;
const Square = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/></svg>;
const Play = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>;
const Pause = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/></svg>;
const Trash2 = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>;
const Settings2 = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/></svg>;
const Volume2 = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>;
const MusicIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>;
const Cloud = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>;
const AlertCircle = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>;
const Save = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>;
const Sliders = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>;

// --- Firebase 安全初始化 ---
const hasFirebaseConfig = typeof __firebase_config !== 'undefined' && __firebase_config;
let app, auth, db, appId;
if (hasFirebaseConfig) {
  try {
    app = initializeApp(JSON.parse(__firebase_config));
    auth = getAuth(app);
    db = getFirestore(app);
    appId = typeof __app_id !== 'undefined' ? __app_id : 'vocal-pitch-trainer';
  } catch (e) {
    console.error("Firebase init fallback", e);
  }
}

// --- 音樂邏輯與常數 ---
const noteStrings = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const majorScaleIntervals = [0, 2, 4, 5, 7, 9, 11];

const keys = noteStrings.map((note, index) => ({
  name: `${note} 大調`,
  rootIndex: index,
  notes: majorScaleIntervals.map(interval => noteStrings[(index + interval) % 12])
}));

function noteFromPitch(frequency) { return Math.round(12 * (Math.log(frequency / 440) / Math.log(2))) + 69; }
function frequencyFromNoteNumber(note) { return 440 * Math.pow(2, (note - 69) / 12); }
function centsOffFromPitch(frequency, note) { return Math.floor(1200 * Math.log(frequency / frequencyFromNoteNumber(note)) / Math.log(2)); }

function autoCorrelate(buf, sampleRate) {
  let SIZE = buf.length; let rms = 0;
  for (let i = 0; i < SIZE; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / SIZE);
  if (rms < 0.01) return -1;

  let r1 = 0, r2 = SIZE - 1, thres = 0.2;
  for (let i = 0; i < SIZE / 2; i++) if (Math.abs(buf[i]) < thres) { r1 = i; break; }
  for (let i = 1; i < SIZE / 2; i++) if (Math.abs(buf[SIZE - i]) < thres) { r2 = SIZE - i; break; }

  buf = buf.slice(r1, r2); SIZE = buf.length;
  let c = new Array(SIZE).fill(0);
  for (let i = 0; i < SIZE; i++) { for (let j = 0; j < SIZE - i; j++) c[i] = c[i] + buf[j] * buf[j + i]; }
  let d = 0; while (c[d] > c[d + 1]) d++;
  let maxval = -1, maxpos = -1;
  for (let i = d; i < SIZE; i++) { if (c[i] > maxval) { maxval = c[i]; maxpos = i; } }
  let T0 = maxpos, x1 = c[T0 - 1], x2 = c[T0], x3 = c[T0 + 1];
  let a = (x1 + x3 - 2 * x2) / 2, b = (x3 - x1) / 2;
  if (a) T0 = T0 - b / (2 * a);
  return sampleRate / T0;
}

const MIN_NOTE = 45; // A2
const MAX_NOTE = 67; // G4
const PERFECT_TOLERANCE_CENTS = 20; // 綠色判定容許值

export default function App() {
  const [user, setUser] = useState(null);
  const [achievements, setAchievements] = useState({});
  const [proAchievements, setProAchievements] = useState({});
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const [isUsingLocalFallback, setIsUsingLocalFallback] = useState(!hasFirebaseConfig);

  const [selectedKeyIndex, setSelectedKeyIndex] = useState(0);
  const [isMicActive, setIsMicActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordings, setRecordings] = useState([]);
  const [isPlayingScale, setIsPlayingScale] = useState(false);
  const [isPadActive, setIsPadActive] = useState(false);
  
  const [isProMode, setIsProMode] = useState(false);
  const [sensitivity, setSensitivity] = useState(75);
  const isProModeRef = useRef(isProMode);

  const [errorMsg, setErrorMsg] = useState("");
  const [activeAudioId, setActiveAudioId] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const playbackAudioRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);
  const requestRef = useRef(null);
  const micGainNodeRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const canvasRef = useRef(null);
  const pitchHistoryRef = useRef([]); 
  const MAX_HISTORY = 200; 
  const activeOscillatorRef = useRef(null); 
  const padAudioNodesRef = useRef(null); 

  const isRecordingRef = useRef(false);
  const isPlayingAudioRef = useRef(false);
  const recordingSessionDataRef = useRef([]);
  const recordingStartTimeRef = useRef(0);
  const activeRecordingRef = useRef(null);
  const playbackRafRef = useRef(null);

  const perfectStreakRef = useRef({ noteNum: null, startTime: null, lastUpdateTime: null });
  const achievementEffectRef = useRef({ active: false, isPro: false, startTime: 0, particles: [] });
  // ★ 新增：追蹤目前被按壓的音符
  const pressedNoteRef = useRef(null);

  const currentScale = keys[selectedKeyIndex].notes;

  const showError = (msg) => { setErrorMsg(msg); setTimeout(() => setErrorMsg(""), 4000); };

  useEffect(() => {
    isProModeRef.current = isProMode;
    perfectStreakRef.current = { noteNum: null, startTime: null, lastUpdateTime: null };
  }, [isProMode]);

  useEffect(() => {
    if (micGainNodeRef.current && audioContextRef.current) {
        // 將 0~100 的數值轉換成 Web Audio 的放大倍數 (約 0.2 倍到 3.0 倍)
        const actualGain = 0.2 + (sensitivity / 100) * 2.8;
        micGainNodeRef.current.gain.setTargetAtTime(actualGain, audioContextRef.current.currentTime, 0.1);
    }
  }, [sensitivity]);

  useEffect(() => {
    if (!hasFirebaseConfig) return; 
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) await signInWithCustomToken(auth, __initial_auth_token);
        else await signInAnonymously(auth);
      } catch (error) { console.error("Auth error:", error); }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!hasFirebaseConfig) {
      const localData = localStorage.getItem('vocal-achievements');
      const localProData = localStorage.getItem('vocal-pro-achievements');
      if (localData) setAchievements(JSON.parse(localData));
      if (localProData) setProAchievements(JSON.parse(localProData));
      return;
    }
    if (!user) return;
    setIsCloudSyncing(true);
    
    const unsubNormal = onSnapshot(doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'achievements'), (docSnap) => {
      if (docSnap.exists()) setAchievements(docSnap.data()); setIsCloudSyncing(false);
    }, (error) => { console.error(error); setIsCloudSyncing(false); });

    const unsubPro = onSnapshot(doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'pro_achievements'), (docSnap) => {
      if (docSnap.exists()) setProAchievements(docSnap.data());
    });
    return () => { unsubNormal(); unsubPro(); };
  }, [user]);

  const updateAchievement = async (noteNum, isPro) => {
    if (isPro) {
        setProAchievements(prev => {
            const newPro = { ...prev, [noteNum]: (prev[noteNum] || 0) + 1 };
            if (hasFirebaseConfig && user) setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'pro_achievements'), newPro, { merge: true }).catch(console.error);
            else localStorage.setItem('vocal-pro-achievements', JSON.stringify(newPro));
            return newPro;
        });
    } else {
        setAchievements(prev => {
            const newAch = { ...prev, [noteNum]: (prev[noteNum] || 0) + 1 };
            if (hasFirebaseConfig && user) setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'achievements'), newAch, { merge: true }).catch(console.error);
            else localStorage.setItem('vocal-achievements', JSON.stringify(newAch));
            return newAch;
        });
    }
  };

  // --- 播放成就音效 (Ding!) ---
  const playDing = () => {
    if (!audioContextRef.current) return;
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    const freqs = [1046.50, 1318.51, 1567.98]; // C6, E6, G6 大調琶音
    freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.02 + i*0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i*0.05);
        osc.stop(ctx.currentTime + 1.5 + i*0.05);
    });
  };

  // --- 觸發成就特效 (煙火 + 音效) ---
  const triggerAchievementEffect = (isPro) => {
    const particles = [];
    const colors = isPro ? ['#ef4444', '#f59e0b', '#fca5a5', '#ffffff'] : ['#fbbf24', '#fef08a', '#ffffff', '#f59e0b'];
    for(let i=0; i<60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 10;
      particles.push({
        x: 0, y: 0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1.0,
        decay: 0.01 + Math.random() * 0.02
      });
    }
    achievementEffectRef.current = { active: true, isPro: isPro, startTime: Date.now(), particles };
    playDing();
  };

  const startNote = (noteNum) => {
    if (!audioContextRef.current) audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    stopNote();
    const freq = frequencyFromNoteNumber(noteNum);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = 'triangle'; osc.frequency.value = freq; osc.connect(gain); gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(0.3, now + 0.05); 
    osc.start(now); activeOscillatorRef.current = { osc, gain };
  };

  const stopNote = () => {
    if (activeOscillatorRef.current && audioContextRef.current) {
      const { osc, gain } = activeOscillatorRef.current;
      const now = audioContextRef.current.currentTime;
      gain.gain.cancelScheduledValues(now); gain.gain.setValueAtTime(gain.gain.value, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.stop(now + 0.1); activeOscillatorRef.current = null;
    }
  };

  const handlePointerDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left; const y = e.clientY - rect.top;
    if (x > 85) return; 
    
    const diatonicNotes = [];
    for (let i = MIN_NOTE; i <= MAX_NOTE; i++) { if (currentScale.includes(noteStrings[i % 12])) diatonicNotes.push(i); }
    const rowHeight = rect.height / diatonicNotes.length;
    const clickedIndex = Math.floor((rect.height - y) / rowHeight);
    if (clickedIndex >= 0 && clickedIndex < diatonicNotes.length) {
        // ★ 記錄被按下的音，並重新繪製畫面以產生按壓回饋
        pressedNoteRef.current = diatonicNotes[clickedIndex];
        startNote(diatonicNotes[clickedIndex]);
        drawCanvas();
    }
  };
  
  const handlePointerUpOrLeave = () => {
      // ★ 釋放按壓狀態並更新畫面
      if (pressedNoteRef.current !== null) {
          pressedNoteRef.current = null;
          drawCanvas();
      }
      stopNote();
  };

  const startPad = (keyIndex) => {
    if (!audioContextRef.current) audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    if (padAudioNodesRef.current) stopPadNode(padAudioNodesRef.current, ctx);
    
    const baseNote = 48 + keyIndex; 
    const notesConfig = [
      { note: baseNote - 12, vol: 1.0 },  // 低八度根音
      { note: baseNote,      vol: 1.0 },  // 根音
      { note: baseNote + 7,  vol: 1.0 },  // 完全五度
      { note: baseNote + 4,  vol: 0.7 },  // 大三度 (凸顯和弦色彩)
      { note: baseNote + 12, vol: 0.8 }   // 高八度根音 (增加高頻包覆感)
    ];

    const masterGain = ctx.createGain(); masterGain.gain.setValueAtTime(0, ctx.currentTime); masterGain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 2); 
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 600; filter.connect(masterGain); masterGain.connect(ctx.destination);
    
    const oscs = notesConfig.flatMap(config => {
      const osc1 = ctx.createOscillator(); osc1.type = 'sine'; 
      const osc2 = ctx.createOscillator(); osc2.type = 'triangle'; osc2.detune.value = 15; 
      const freq = frequencyFromNoteNumber(config.note);
      osc1.frequency.value = freq; osc2.frequency.value = freq;

      // ★ 個別控制每個音符的音量
      const noteGain = ctx.createGain();
      noteGain.gain.value = config.vol;
      
      osc1.connect(noteGain); osc2.connect(noteGain); 
      noteGain.connect(filter);
      
      osc1.start(ctx.currentTime); osc2.start(ctx.currentTime);
      return [osc1, osc2];
    });
    padAudioNodesRef.current = { masterGain, oscs };
  };

  const stopPadNode = (nodes, ctx) => {
    const { masterGain, oscs } = nodes; const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now); masterGain.gain.setValueAtTime(masterGain.gain.value, now); masterGain.gain.linearRampToValueAtTime(0, now + 1.5); 
    oscs.forEach(osc => osc.stop(now + 1.6));
  };

  const togglePad = () => {
    if (isPadActive) {
      if (padAudioNodesRef.current && audioContextRef.current) { stopPadNode(padAudioNodesRef.current, audioContextRef.current); padAudioNodesRef.current = null; }
      setIsPadActive(false);
    } else { startPad(selectedKeyIndex); setIsPadActive(true); }
  };

  const playScale = () => {
    if (isPlayingScale) return;
    setIsPlayingScale(true);
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const baseNote = 60 + selectedKeyIndex; const scaleIntervals = [0, 2, 4, 5, 7, 9, 11, 12]; const now = ctx.currentTime;
    scaleIntervals.forEach((interval, index) => {
      const freq = frequencyFromNoteNumber(baseNote + interval); const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = 'triangle'; osc.frequency.value = freq; osc.connect(gain); gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0, now + index * 0.35); gain.gain.linearRampToValueAtTime(0.2, now + index * 0.35 + 0.05); gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.35 + 0.35);
      osc.start(now + index * 0.35); osc.stop(now + index * 0.35 + 0.35);
    });
    setTimeout(() => { setIsPlayingScale(false); ctx.close(); }, scaleIntervals.length * 350 + 100);
  };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.clientWidth; const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;

    ctx.clearRect(0, 0, width, height);
    
    const diatonicNotes = [];
    for (let i = MIN_NOTE; i <= MAX_NOTE; i++) {
      if (currentScale.includes(noteStrings[i % 12])) diatonicNotes.push(i);
    }
    const rowHeight = height / diatonicNotes.length;

    const getPitchY = (exactNote) => {
      if (diatonicNotes.length === 0) return 0;
      if (exactNote <= diatonicNotes[0]) {
        const diff = diatonicNotes.length > 1 ? diatonicNotes[1] - diatonicNotes[0] : 2;
        const frac = (exactNote - diatonicNotes[0]) / diff;
        return height - (frac + 0.5) * rowHeight;
      }
      let lowerIdx = 0;
      while (lowerIdx < diatonicNotes.length - 1 && diatonicNotes[lowerIdx + 1] <= exactNote) {
        lowerIdx++;
      }
      let frac = lowerIdx;
      if (lowerIdx < diatonicNotes.length - 1) {
        const lower = diatonicNotes[lowerIdx];
        const upper = diatonicNotes[lowerIdx + 1];
        frac += (exactNote - lower) / (upper - lower);
      } else {
        const diff = diatonicNotes.length > 1 ? diatonicNotes[lowerIdx] - diatonicNotes[lowerIdx - 1] : 2;
        frac += (exactNote - diatonicNotes[lowerIdx]) / diff;
      }
      return height - (frac + 0.5) * rowHeight;
    };

    // 背景橫線
    diatonicNotes.forEach((noteNum, index) => {
      const y = height - ((index + 1) * rowHeight);
      ctx.fillStyle = index % 2 === 0 ? '#ffffff' : '#f8fafc'; ctx.fillRect(0, y, width, rowHeight);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1; ctx.stroke();
    });

    // 左側琴鍵區
    const keyWidth = 85; 
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, keyWidth, height);

    diatonicNotes.forEach((noteNum, index) => {
      const y = height - ((index + 1) * rowHeight);
      
      // ★ 按壓反饋：背景變暗
      const isPressed = pressedNoteRef.current === noteNum;
      if (isPressed) {
          ctx.fillStyle = '#cbd5e1'; 
          ctx.fillRect(0, y, keyWidth, rowHeight);
      }

      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(keyWidth, y); ctx.strokeStyle = '#e2e8f0'; ctx.stroke();
      
      const noteName = noteStrings[noteNum % 12];
      const octave = Math.floor(noteNum / 12) - 1;
      const stdCount = achievements[noteNum.toString()];
      const proCount = proAchievements[noteNum.toString()];
      const hasAchievement = (stdCount > 0 || proCount > 0);

      // ★ 按壓反饋：文字與圖示往下偏移 2px
      const textYOffset = isPressed ? 2 : 0;

      ctx.fillStyle = '#475569'; 
      ctx.font = `bold ${Math.max(14, rowHeight * 0.4)}px sans-serif`; 
      ctx.textAlign = 'center'; 
      ctx.textBaseline = 'middle';

      if (hasAchievement) {
        ctx.fillText(`${noteName}${octave}`, keyWidth / 2 - 12, y + rowHeight / 2 + textYOffset);
        
        let drawX = keyWidth / 2 + 15; 
        if (proCount && proCount > 0) {
          ctx.font = `${Math.max(12, rowHeight * 0.35)}px sans-serif`;
          ctx.fillText('🏆', drawX, y + rowHeight / 2 - 8 + textYOffset);
          ctx.fillStyle = '#b91c1c'; 
          ctx.font = `bold ${Math.max(10, rowHeight * 0.25)}px sans-serif`;
          ctx.fillText(proCount.toString(), drawX, y + rowHeight / 2 + 8 + textYOffset);
          drawX += 24; 
        } else if (stdCount && stdCount > 0) {
          ctx.font = `${Math.max(12, rowHeight * 0.35)}px sans-serif`;
          ctx.fillText('👑', drawX, y + rowHeight / 2 - 8 + textYOffset);
          ctx.fillStyle = '#b45309'; 
          ctx.font = `bold ${Math.max(10, rowHeight * 0.25)}px sans-serif`;
          ctx.fillText(stdCount.toString(), drawX, y + rowHeight / 2 + 8 + textYOffset);
        }
      } else {
        ctx.fillText(`${noteName}${octave}`, keyWidth / 2, y + rowHeight / 2 + textYOffset);
      }
    });
    
    // 重繪右側的區隔線
    ctx.beginPath(); ctx.moveTo(keyWidth, 0); ctx.lineTo(keyWidth, height); ctx.strokeStyle = '#cbd5e1'; ctx.stroke();

    // 畫中央進度光環
    const history = pitchHistoryRef.current;
    if (history.length > 0) {
      const latest = history[history.length - 1];
      if (latest && latest.isValid) {
        const isPerfect = currentScale.includes(noteStrings[latest.noteNum % 12]) && Math.abs(latest.centsOff) <= PERFECT_TOLERANCE_CENTS;
        
        if (isPerfect && perfectStreakRef.current.noteNum === latest.noteNum && !achievementEffectRef.current.active) {
          const targetTime = isProModeRef.current ? 5000 : 3000; 
          const progress = Math.min(1, (Date.now() - perfectStreakRef.current.startTime) / targetTime);
          
          if (progress > 0.05) {
              const centerX = width / 2;
              const centerY = height / 2;
              const radius = 50; 
              
              ctx.beginPath();
              ctx.arc(centerX, centerY, radius, -Math.PI / 2, (-Math.PI / 2) + (Math.PI * 2 * progress));
              ctx.strokeStyle = isProModeRef.current ? 'rgba(239, 68, 68, 0.25)' : 'rgba(251, 191, 36, 0.35)'; 
              ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke();

              ctx.beginPath();
              ctx.arc(centerX, centerY, radius - 10, -Math.PI / 2, (-Math.PI / 2) + (Math.PI * 2 * progress));
              ctx.strokeStyle = isProModeRef.current ? 'rgba(239, 68, 68, 0.7)' : 'rgba(251, 191, 36, 0.9)'; 
              ctx.lineWidth = 4; ctx.stroke();
          }
        }
      }
    }

    // ★ 使用 clip() 裁切畫布，確保線條只在琴鍵右側繪製，不會蓋住音名
    ctx.save();
    ctx.beginPath();
    ctx.rect(keyWidth, 0, width - keyWidth, height);
    ctx.clip();

    // 畫音高軌跡 (瀑布流：最新點永遠貼齊右側)
    if (history.length > 0) {
        const pointWidth = width / MAX_HISTORY;
        const rightPadding = 80; // 讓最新點往左移一點的距離
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; 

        for (let i = 1; i < history.length; i++) {
            const prev = history[i - 1], curr = history[i];
            if (prev.isValid && curr.isValid) {
                ctx.beginPath();
                // 加入 rightPadding 偏移量，讓最新的點不再死貼邊緣
                const x1 = width - rightPadding - (history.length - 1 - (i - 1)) * pointWidth;
                const x2 = width - rightPadding - (history.length - 1 - i) * pointWidth;
                
                ctx.moveTo(x1, getPitchY(prev.noteNum + (prev.centsOff / 100)));
                ctx.lineTo(x2, getPitchY(curr.noteNum + (curr.centsOff / 100)));
                const isPerfect = currentScale.includes(noteStrings[curr.noteNum % 12]) && Math.abs(curr.centsOff) <= PERFECT_TOLERANCE_CENTS;
                
                ctx.lineWidth = 7;
                ctx.strokeStyle = isPerfect ? '#22c55e' : '#ef4444'; 
                ctx.stroke();
            }
        }

        const latest = history[history.length - 1];
        if (latest && latest.isValid) {
            const x = width - rightPadding;
            const y = getPitchY(latest.noteNum + (latest.centsOff / 100));
            const isPerfect = currentScale.includes(noteStrings[latest.noteNum % 12]) && Math.abs(latest.centsOff) <= PERFECT_TOLERANCE_CENTS;

            ctx.beginPath(); ctx.arc(x, y, 7, 0, 2 * Math.PI);
            ctx.fillStyle = isPerfect ? '#22c55e' : '#ef4444'; ctx.fill();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
        }
    }

    // 恢復畫布狀態，以免裁切影響到後續的特效繪製
    ctx.restore();

    // --- 全新大獎盃 & Awesome 特效 ---
    if (achievementEffectRef.current.active) {
      const effectAge = Date.now() - achievementEffectRef.current.startTime;
      const effectDuration = 2800; // 總時長
      
      if (effectAge > effectDuration) {
        achievementEffectRef.current.active = false;
      } else {
        const centerX = width / 2;
        let dY = 0;
        let scale = 1;
        let rotation = 0;
        let alpha = 1;

        // 階段 1: 瞬間放大 (0 - 250ms)
        if (effectAge < 250) {
            scale = 1 + 0.5 * Math.pow(effectAge / 250, 0.5); 
        } 
        // 階段 2: 保持最大並左右晃動 (250ms - 650ms)
        else if (effectAge < 650) {
            scale = 1.5;
            rotation = Math.sin((effectAge - 250) / 20) * 0.15; 
        } 
        // 階段 3: 稍微縮回並定格停留，滿足「晚 0.5 秒消失」 (650ms - 2000ms) 
        else if (effectAge < 2000) {
            const shrinkProgress = Math.min(1, (effectAge - 650) / 200);
            scale = 1.5 - (0.3 * shrinkProgress); 
        } 
        // 階段 4: 上浮並淡出消失 (2000ms - 2800ms)
        else {
            const fadeProgress = (effectAge - 2000) / 800;
            scale = 1.2 + (fadeProgress * 0.3); 
            dY = -(fadeProgress * 80); 
            alpha = 1 - Math.pow(fadeProgress, 2);
        }

        ctx.save();
        ctx.translate(centerX, height / 2 + dY);

        // --- 畫煙火粒子特效 ---
        const particles = achievementEffectRef.current.particles;
        if (particles) {
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.2; // 重力
                p.life -= p.decay;

                if (p.life > 0) {
                    ctx.globalAlpha = Math.max(0, p.life * alpha); 
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
        }
        ctx.globalAlpha = Math.max(0, alpha); // 重置透明度給獎盃
        
        ctx.rotate(rotation);
        ctx.scale(scale, scale);
        
        ctx.font = `80px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(achievementEffectRef.current.isPro ? '🏆' : '👑', 0, -20);
        
        // 繪製 Awesome! 字眼
        const isPro = achievementEffectRef.current.isPro;
        ctx.font = `900 32px sans-serif`;
        ctx.fillStyle = isPro ? '#ef4444' : '#fbbf24'; 
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.lineJoin = 'round';
        
        ctx.strokeText('Awesome!', 0, 45); // 白邊
        ctx.fillText('Awesome!', 0, 45); // 內文

        ctx.restore();
      }
    }

  }, [currentScale, achievements, proAchievements]);

  const analyzePitch = useCallback(() => {
    if (!analyserRef.current || !isMicActive) return;

    const buffer = new Float32Array(analyserRef.current.fftSize);
    analyserRef.current.getFloatTimeDomainData(buffer);
    const ac = autoCorrelate(buffer, audioContextRef.current.sampleRate);
    
    let currentDataPoint = { isValid: false, noteNum: 0, centsOff: 0 };
    const nowTime = Date.now();
    const modeIsPro = isProModeRef.current;
    const targetDuration = modeIsPro ? 5000 : 3000;

    if (ac !== -1) {
      const noteNum = noteFromPitch(ac);
      const centsOff = centsOffFromPitch(ac, noteNum);
      
      if (noteNum >= MIN_NOTE && noteNum <= MAX_NOTE) {
        currentDataPoint = { isValid: true, noteNum, centsOff };
        const isPerfect = currentScale.includes(noteStrings[noteNum % 12]) && Math.abs(centsOff) <= PERFECT_TOLERANCE_CENTS;

        if (!isPlayingAudioRef.current && isPerfect) {
            const streak = perfectStreakRef.current;
            if (streak.noteNum === noteNum) {
                if (nowTime - streak.startTime >= targetDuration) {
                    updateAchievement(noteNum.toString(), modeIsPro);
                    triggerAchievementEffect(modeIsPro);
                    streak.startTime = nowTime;
                }
                streak.lastUpdateTime = nowTime;
            } else {
                perfectStreakRef.current = { noteNum, startTime: nowTime, lastUpdateTime: nowTime };
            }
        } else {
            perfectStreakRef.current = { noteNum: null, startTime: null, lastUpdateTime: null };
        }
      } else { perfectStreakRef.current = { noteNum: null, startTime: null, lastUpdateTime: null }; }
    } else { perfectStreakRef.current = { noteNum: null, startTime: null, lastUpdateTime: null }; }

    if (isRecordingRef.current) {
      recordingSessionDataRef.current.push({
        time: nowTime - recordingStartTimeRef.current, ...currentDataPoint
      });
    }

    if (!isPlayingAudioRef.current) {
      pitchHistoryRef.current.push(currentDataPoint);
      if (pitchHistoryRef.current.length > MAX_HISTORY) pitchHistoryRef.current.shift(); 
      drawCanvas();
    }
    requestRef.current = requestAnimationFrame(analyzePitch);
  }, [isMicActive, drawCanvas, currentScale, user]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    const handleResize = (entries) => {
      const { width, height } = entries[0].contentRect;
      if (width === 0 || height === 0) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr; canvas.height = height * dpr;
      canvas.getContext('2d').scale(dpr, dpr); drawCanvas(); 
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(parent);
    return () => resizeObserver.disconnect();
  }, [drawCanvas]);

  const toggleMic = async () => {
    if (isMicActive) {
      stopMic();
    } else {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
           throw new Error("您的瀏覽器禁用了麥克風，或此網頁並非安全連線(HTTPS)。");
        }
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        audioContextRef.current = new AudioCtx();
        if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();

        const gainNode = audioContextRef.current.createGain();
        gainNode.gain.value = 0.2 + (sensitivity / 100) * 2.8;
        micGainNodeRef.current = gainNode;

        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 2048;
        
        const source = audioContextRef.current.createMediaStreamSource(stream);
        source.connect(gainNode);
        gainNode.connect(analyserRef.current);
        
        pitchHistoryRef.current = [];
        perfectStreakRef.current = { noteNum: null, startTime: null, lastUpdateTime: null };
        achievementEffectRef.current = { active: false, isPro: false, startTime: 0, particles: [] };
        setIsMicActive(true);
        setErrorMsg("");
      } catch (err) {
        console.error(err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          showError("麥克風被拒絕。請確保您已授權麥克風權限，或嘗試在獨立網頁中執行。");
        } else {
          showError(err.message || "無法存取麥克風，請確認瀏覽器權限。");
        }
      }
    }
  };

  const stopMic = () => {
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    if (audioContextRef.current) audioContextRef.current.close();
    if (isRecording) stopRecording();
    setIsMicActive(false);
    perfectStreakRef.current = { noteNum: null, startTime: null, lastUpdateTime: null };
  };

  const startRecording = () => {
    if (!streamRef.current) return;
    isRecordingRef.current = true;
    recordingSessionDataRef.current = [];
    recordingStartTimeRef.current = Date.now();
    audioChunksRef.current = [];
    
    try {
        const mediaRecorder = new MediaRecorder(streamRef.current);
        mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const audioUrl = URL.createObjectURL(audioBlob);
          setRecordings(prev => [...prev, { 
            id: Date.now(), url: audioUrl, date: new Date().toLocaleTimeString(), pitchData: [...recordingSessionDataRef.current] 
          }]);
          isRecordingRef.current = false;
        };
        mediaRecorderRef.current = mediaRecorder;
        mediaRecorder.start();
        setIsRecording(true);
    } catch (err) { showError("此環境不支援錄音功能。"); }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") mediaRecorderRef.current.stop();
    setIsRecording(false); isRecordingRef.current = false;
  };

  const startPlaybackAnimation = useCallback(() => {
    const animate = () => {
      if (!playbackAudioRef.current || !isPlayingAudioRef.current || !activeRecordingRef.current) return;
      const currentTime = playbackAudioRef.current.currentTime * 1000;
      const data = activeRecordingRef.current.pitchData;
      if (data && data.length > 0) {
        let lastIdx = 0, low = 0, high = data.length - 1;
        while (low <= high) {
          let mid = Math.floor((low + high) / 2);
          if (data[mid].time <= currentTime) { lastIdx = mid; low = mid + 1; } else { high = mid - 1; }
        }
        pitchHistoryRef.current = data.slice(Math.max(0, lastIdx - MAX_HISTORY + 1), lastIdx + 1);
        drawCanvas();
      }
      if (isPlayingAudioRef.current) playbackRafRef.current = requestAnimationFrame(animate);
    };
    playbackRafRef.current = requestAnimationFrame(animate);
  }, [drawCanvas]);

  const handlePlayPause = (rec) => {
    if (isRecording) return showError("錄音時無法播放音檔。");
    if (activeAudioId === rec.id) {
      if (isPlayingAudio) {
        playbackAudioRef.current.pause(); setIsPlayingAudio(false); isPlayingAudioRef.current = false;
        if (playbackRafRef.current) cancelAnimationFrame(playbackRafRef.current);
      } else {
        playbackAudioRef.current.play(); setIsPlayingAudio(true); isPlayingAudioRef.current = true; startPlaybackAnimation();
      }
    } else {
      if (playbackAudioRef.current) { playbackAudioRef.current.pause(); if (playbackRafRef.current) cancelAnimationFrame(playbackRafRef.current); }
      const audio = new Audio(rec.url);
      audio.onended = () => {
        setIsPlayingAudio(false); isPlayingAudioRef.current = false; setActiveAudioId(null);
        if (playbackRafRef.current) cancelAnimationFrame(playbackRafRef.current); pitchHistoryRef.current = []; drawCanvas();
      };
      playbackAudioRef.current = audio; activeRecordingRef.current = rec;
      audio.play(); setActiveAudioId(rec.id); setIsPlayingAudio(true); isPlayingAudioRef.current = true; startPlaybackAnimation();
    }
  };

  const handleStopPlayback = (id) => {
    if (activeAudioId === id && playbackAudioRef.current) {
      playbackAudioRef.current.pause(); playbackAudioRef.current.currentTime = 0;
      setIsPlayingAudio(false); isPlayingAudioRef.current = false; setActiveAudioId(null);
      if (playbackRafRef.current) cancelAnimationFrame(playbackRafRef.current); pitchHistoryRef.current = []; drawCanvas();
    }
  };

  const toggleRecording = () => {
    if (isRecording) { stopRecording(); } else {
      if (!isMicActive) toggleMic().then(() => { if (streamRef.current) setTimeout(startRecording, 300); });
      else startRecording();
    }
  };

  const deleteRecording = (id) => {
    if (activeAudioId === id) handleStopPlayback(id);
    setRecordings(prev => prev.filter(rec => rec.id !== id));
  };

  useEffect(() => {
    return () => {
      if (playbackAudioRef.current) playbackAudioRef.current.pause();
      if (playbackRafRef.current) cancelAnimationFrame(playbackRafRef.current);
      if (padAudioNodesRef.current && audioContextRef.current) padAudioNodesRef.current.oscs.forEach(osc => osc.stop());
    };
  }, []);

  useEffect(() => {
    if (isMicActive) requestRef.current = requestAnimationFrame(analyzePitch);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [isMicActive, analyzePitch]);

  return (
    <div className="absolute inset-0 w-full h-full bg-white text-slate-800 font-sans flex justify-center overflow-hidden">
      
      {errorMsg && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-red-500 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-sm max-w-[90%] whitespace-normal font-medium leading-relaxed">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{errorMsg}</span>
        </div>
      )}

      <div className="w-full h-full max-w-md bg-white flex flex-col relative z-0 shadow-xl border-x border-slate-100">
        
        <div 
          className="px-4 pb-3 pt-3 border-b border-slate-100 flex flex-col gap-3 bg-white shrink-0 relative z-10"
          style={{ paddingTop: 'calc(0.75rem + env(safe-area-inset-top, 0px))' }}
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 overflow-hidden">
              <h1 className="text-lg font-bold tracking-wide text-slate-700 truncate">天下第一準</h1>
              {isUsingLocalFallback ? (
                <span title="本機離線存檔中" className="shrink-0 flex items-center gap-1 text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-md"><Save className="w-3 h-3"/> 本機</span>
              ) : user ? (
                <span title="雲端同步中" className="shrink-0">
                  {isCloudSyncing ? <Cloud className="w-4 h-4 text-slate-300 animate-pulse" /> : <Cloud className="w-4 h-4 text-green-400" />}
                </span>
              ) : null}
            </div>
            
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={togglePad} className={`p-1.5 rounded-full transition-colors ${isPadActive ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}><MusicIcon className="w-4 h-4" /></button>
              <button onClick={playScale} disabled={isPlayingScale} className={`p-1.5 rounded-full transition-colors ${isPlayingScale ? 'bg-slate-100 text-slate-400' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}><Volume2 className="w-4 h-4" /></button>
              <div className="relative">
                <select 
                  className="appearance-none bg-slate-100 text-slate-700 font-medium py-1 pl-3 pr-8 rounded-full focus:outline-none focus:ring-2 focus:ring-slate-300 text-xs"
                  value={selectedKeyIndex}
                  onChange={(e) => {
                    const newKeyIndex = Number(e.target.value); setSelectedKeyIndex(newKeyIndex); pitchHistoryRef.current = []; if (isPadActive) startPad(newKeyIndex);
                  }}
                >
                  {keys.map((key, i) => <option key={i} value={i}>{key.name}</option>)}
                </select>
                <Settings2 className="absolute right-2.5 top-1.5 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mt-1 gap-2">
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsProMode(!isProMode)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all shadow-sm shrink-0 border ${isProMode ? 'bg-red-500 text-white border-red-600' : 'bg-white text-slate-400 border-slate-200'}`}
                >
                  PRO 模式
                </button>
                <span className="text-[10px] text-slate-500 font-medium truncate">
                  {isProMode ? "5秒金紅獎盃 🏆" : "3秒獲得皇冠 👑"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 bg-slate-50 px-2 py-1.5 rounded-lg border border-slate-100">
              <Sliders className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[10px] font-bold text-slate-400">靈敏度</span>
              <input 
                title="調整麥克風靈敏度"
                type="range" min="0" max="100" step="1" 
                value={sensitivity} 
                onChange={(e) => setSensitivity(parseFloat(e.target.value))}
                className="w-14 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-500" 
              />
            </div>
          </div>

        </div>

        <div className="flex-1 relative bg-slate-100 overflow-hidden shadow-inner w-full min-h-0 z-0">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block touch-none" onPointerDown={handlePointerDown} onPointerUp={handlePointerUpOrLeave} onPointerLeave={handlePointerUpOrLeave} onPointerCancel={handlePointerUpOrLeave} />
          {!isMicActive && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-10 pointer-events-none">
              <div className="bg-slate-800/80 text-white px-5 py-2.5 rounded-full shadow-lg flex items-center gap-2 pointer-events-none">
                <MicOff className="w-4 h-4" />
                <span className="font-medium text-sm">點擊下方按鈕開始練習</span>
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 bg-white border-t border-slate-100 flex flex-col w-full relative z-20">
          {recordings.length > 0 && (
            <div className="px-4 py-3 border-b border-slate-100 max-h-[25vh] overflow-y-auto bg-slate-50/50">
              <h2 className="text-[11px] font-bold text-slate-400 mb-2 uppercase tracking-wider">錄音紀錄</h2>
              <div className="space-y-2">
                {recordings.map(rec => (
                  <div key={rec.id} className="flex items-center justify-between bg-white p-2 rounded-xl border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => handlePlayPause(rec)} className="w-7 h-7 bg-slate-100 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer relative z-30">
                        {activeAudioId === rec.id && isPlayingAudio ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                      </button>
                      <button onClick={() => handleStopPlayback(rec.id)} disabled={activeAudioId !== rec.id} className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer relative z-30 ${activeAudioId === rec.id ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'text-slate-300'}`}>
                        <Square className="w-3 h-3 fill-current" />
                      </button>
                      <span className="text-xs font-medium text-slate-600 ml-1">{rec.date}</span>
                    </div>
                    <button onClick={() => deleteRecording(rec.id)} className="p-1.5 text-slate-300 hover:text-red-500 transition-colors cursor-pointer relative z-30"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="p-3 flex justify-around items-center" style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 16px))' }}>
            <button onClick={toggleMic} className={`flex flex-col items-center gap-1 w-20 transition-colors cursor-pointer relative z-30 ${isMicActive ? 'text-slate-800' : 'text-slate-400'}`}>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isMicActive ? 'bg-slate-100 shadow-inner' : 'bg-white shadow-md border border-slate-50'}`}>
                {isMicActive ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </div>
              <span className="text-[11px] font-bold mt-1">{isMicActive ? '停止監聽' : '開始練習'}</span>
            </button>
            <button onClick={toggleRecording} className="flex flex-col items-center gap-1 w-20 cursor-pointer relative z-30">
              <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-md ${isRecording ? 'bg-slate-800 animate-pulse' : 'bg-red-500'}`}>
                {isRecording ? <Square className="w-5 h-5 text-white fill-current" /> : <Circle className="w-5 h-5 text-white fill-current" />}
              </div>
              <span className={`text-[11px] font-bold mt-1 ${isRecording ? 'text-red-500' : 'text-slate-500'}`}>{isRecording ? '停止錄音' : '開始錄音'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}