import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, ArrowRight, Sparkles, Terminal, CheckCircle, Brain, Code, Database, Rocket, 
  Users, Target, Globe, Cpu, Gamepad2, LayoutDashboard, Box, Key, MessageSquare, 
  Settings, LogOut, Menu, Activity, Bell, Edit, ShieldCheck, Copy, BellRing, 
  UserPlus, Shield, User, Lock, Check, MessageSquareText, Send, Bot, 
  SendHorizontal, Crown, MessageSquareDashed, AlertCircle, Info, Trash2, X, Upload 
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, signInAnonymously, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, collection, addDoc, onSnapshot, deleteDoc, doc, getDocs } from 'firebase/firestore';

// --- FIREBASE SETUP ---
// Ganti dengan konfigurasi dari Firebase Console Anda (Untuk penggunaan Lokal)
const localFirebaseConfig = {
  apiKey: "AIzaSyBDGrJSY9GkmaJo0Yz3T8aQfOAO4z5bRUs",
  authDomain: "localstorage-5b17d.firebaseapp.com",
  projectId: "localstorage-5b17d",
  storageBucket: "localstorage-5b17d.firebasestorage.app",
  messagingSenderId: "303164255378",
  appId: "1:303164255378:web:33d9bbc75815805f5f0a4b"
};

// Deteksi otomatis: Gunakan config canvas jika sedang pratinjau, gunakan local config jika di VSCode/Lokal
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : localFirebaseConfig;
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : '1:303164255378:web:33d9bbc75815805f5f0a4b'; // ID aplikasi Anda untuk database

// --- DATA CONSTANTS ---
const SIDEBAR_LINKS = [
  { name: 'Dashboard', icon: LayoutDashboard, tab: 'Dashboard', roles: ['admin', 'member'] },
  { name: 'Aura Ecosystem', icon: Box, tab: 'Aura-Ecosystem', roles: ['admin', 'member'] },
  { name: 'My License', icon: Key, tab: 'My-License', roles: ['admin', 'member'] },
  { name: 'Community Chat', icon: MessageSquare, tab: 'Community-Chat', roles: ['admin', 'member'] },
  { name: 'Monitor & Akses', icon: Users, tab: 'Admin-Monitor', roles: ['admin'] },
  { name: 'Support System', icon: Cpu, tab: 'Live-Support', roles: ['admin', 'member'] },
  { name: 'Settings', icon: Settings, tab: 'Settings', roles: ['admin', 'member'] },
];

const ECOSYSTEM_PRODUCTS = [
  { id: 'web-gen', title: 'AURA Web Generator', shortDesc: 'Engine pembuat Web SaaS instan.', fullDesc: 'Sistem cerdas untuk mengotomatisasi pembuatan arsitektur web modern, memangkas waktu koding UI/UX dari hitungan minggu menjadi detik menggunakan komponen siap produksi.', icon: Globe, color: 'blue', theme: 'from-blue-600 to-cyan-500', actionText: 'Buka Web Generator', link: 'https://gemini.google.com/gem/1lvEGr5TfZDPZbQkNNZxA2Fvf4FPn085K?usp=sharing' },
  { id: 'prompt-eng', title: 'AURA Prompt Engineering', shortDesc: 'Framework LLM tingkat lanjut.', fullDesc: 'Library dan kerangka logis eksklusif untuk berkomunikasi dengan AI. Berguna untuk memanipulasi respons AI agar menghasilkan output level arsitek software.', icon: Terminal, color: 'purple', theme: 'from-purple-600 to-indigo-500', actionText: 'Akses Prompt Library', link: 'https://gemini.google.com/gem/13EBxBQ_-A-OadWMwk1TXxt4eLvIN_KQQ?usp=sharing' },
  { id: 'code-puzzle', title: 'AURA Code Puzzle', shortDesc: 'Sistem pelatihan logika backend.', fullDesc: 'Platform pelatihan interaktif untuk meningkatkan intuisi algoritmik pengguna dengan memecahkan kasus rekayasa perangkat lunak dunia nyata.', icon: Cpu, color: 'emerald', theme: 'from-emerald-500 to-teal-400', actionText: 'Mulai Latihan Logika', link: 'https://gemini.google.com/gem/1p5bCIEugvBBhuT7MX3ssJ9fyaHJ7sBsg?usp=sharing' },
  { id: 'game-engine', title: 'AURA Game Engine', shortDesc: 'Mesin pembuat game HTML5.', fullDesc: 'Toolkit komprehensif untuk merancang sistem gamifikasi interaktif yang berjalan mulus di browser dengan simulasi physics dan rendering 60FPS.', icon: Gamepad2, color: 'rose', theme: 'from-rose-500 to-pink-500', actionText: 'Luncurkan Game Engine', link: 'https://gemini.google.com/gem/1iLpHJZWcnro9SnV1lNpKBOmV4cVkXrke?usp=sharing' }
];

// Reusable Logo Component
const BrandLogo = () => (
  <div className="flex flex-col justify-center">
    <h1 className="text-xl md:text-2xl font-black tracking-wider font-heading text-transparent bg-clip-text bg-gradient-to-r from-white via-red-500 to-blue-500 drop-shadow-[0_0_12px_rgba(255,255,255,0.4)] leading-none">
      AURAProject
    </h1>
    <p className="text-[10px] text-blue-200 font-bold tracking-widest mt-1 uppercase leading-none">@LogicFunnel</p>
  </div>
);

export default function App() {
  // --- STATE MANAGEMENT ---
  const [view, setView] = useState('landing');
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [floatingPopup, setFloatingPopup] = useState({ show: false, message: '' });
  const [popupSeenLast, setPopupSeenLast] = useState(Date.now());

  // Firestore Data States
  const [announcements, setAnnouncements] = useState([]);
  const [memberSessions, setMemberSessions] = useState([]);
  const [customMembers, setCustomMembers] = useState([]);
  const [communityMessages, setCommunityMessages] = useState([]);
  
  // Chatbot & Settings States
  const [chatHistory, setChatHistory] = useState([]);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [tempAvatar, setTempAvatar] = useState(null);
  
  const chatEndRef = useRef(null);
  const communityEndRef = useRef(null);

  // --- INIT AUTH & LISTENERS ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) { console.error("Firebase Auth Error", e); }
    };
    initAuth();
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    const unsubs = [];

    // Announcements
    unsubs.push(onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'announcements'), (snapshot) => {
      setAnnouncements(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => b.timestamp - a.timestamp));
    }, console.error));

    // Sessions & Online Tracking
    addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'member_sessions'), {
      name: currentUser.name, role: currentUser.role, username: currentUser.username, timestamp: Date.now(), status: 'Online'
    }).catch(console.error);

    unsubs.push(onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'member_sessions'), (snapshot) => {
      setMemberSessions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => b.timestamp - a.timestamp));
    }, console.error));

    // Popups
    unsubs.push(onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'global_popups'), (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added" && change.doc.data().timestamp > popupSeenLast) {
          showPopup(change.doc.data().message);
          setPopupSeenLast(Date.now());
        }
      });
    }, console.error));

    // Community Chat
    unsubs.push(onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'community_messages'), (snapshot) => {
      setCommunityMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.timestamp - b.timestamp));
    }, console.error));

    // Custom Members
    if (currentUser.role === 'admin') {
      unsubs.push(onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'custom_members'), (snapshot) => {
        setCustomMembers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }, console.error));
    }

    return () => unsubs.forEach(unsub => unsub());
  }, [currentUser, popupSeenLast]);

  // Scroll to bottom
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatHistory, isBotTyping]);
  useEffect(() => { communityEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [communityMessages]);

  // --- UTILS ---
  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const showPopup = (msg) => {
    setFloatingPopup({ show: true, message: msg });
    setTimeout(() => setFloatingPopup({ show: false, message: '' }), 6000);
  };

  const calculateOnlineUsers = () => {
    const THIRTY_MINUTES = 30 * 60 * 1000;
    const now = Date.now();
    const uniqueOnline = new Set();
    memberSessions.forEach(session => {
      if ((now - session.timestamp) < THIRTY_MINUTES) uniqueOnline.add(session.username);
    });
    return uniqueOnline.size;
  };

  // --- HANDLERS ---
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const u = e.target.username.value.trim();
    const p = e.target.password.value;
    const remember = e.target.remember.checked;
    
    if (remember) localStorage.setItem('aura_rem_user', u);
    else localStorage.removeItem('aura_rem_user');

    try {
      if (u === 'admin' && p === 'admin123') {
        setCurrentUser({ name: 'Super Admin', username: 'admin', role: 'admin', batch: 'Elite Master', avatar: null });
      } else if (u === 'member' && p === 'member123') {
        setCurrentUser({ name: 'Pro Member', username: 'member', role: 'member', batch: 'Batch 1', avatar: null });
      } else {
        const snapshot = await getDocs(collection(db, 'artifacts', appId, 'public', 'data', 'custom_members'));
        const found = snapshot.docs.map(doc => doc.data()).find(m => m.username === u && m.password === p);
        if(found) {
          setCurrentUser({ name: found.name, username: found.username, role: 'member', batch: 'Batch 1', avatar: null });
        } else {
          showToast('Sandi Anda salah atau akses tidak ditemukan!', 'error');
          return;
        }
      }
      setView('dashboard');
      showToast('Berhasil masuk ke Dashboard!', 'success');
      setChatHistory([{ role: 'model', parts: [{ text: `Halo! Saya AI Support System. Ada yang bisa saya bantu terkait AURA Project hari ini?` }] }]);
    } catch(err) {
      showToast('Terjadi kesalahan jaringan', 'error');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setTempAvatar(null);
    setView('landing');
    showToast('Anda telah keluar dari sistem.', 'info');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran foto profil maksimal 2 MB!', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setTempAvatar(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const saveSettings = (e) => {
    e.preventDefault();
    const newName = e.target.name.value;
    setCurrentUser({ ...currentUser, name: newName, avatar: tempAvatar || currentUser.avatar });
    showToast('Pengaturan profil berhasil disimpan!', 'success');
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    const input = e.target.message.value.trim();
    if (!input) return;
    
    e.target.reset();
    const newHistory = [...chatHistory, { role: 'user', parts: [{ text: input }] }];
    setChatHistory(newHistory);
    setIsBotTyping(true);

   // --- DETEKSI API KEY AMAN ---
    let apiKey = "";
    try {
      // Mendeteksi apakah berjalan di Vite (Lokal)
      if (typeof import.meta !== 'undefined' && import.meta.env) {
        apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
      }
    } catch (error) {
      // Jika di Canvas atau lingkungan selain Vite, abaikan error
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

    let retries = 2;
    let delay = 1000;
    let botReply = "Maaf, sistem sedang sibuk.";

    while (retries > 0) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: newHistory,
            systemInstruction: { parts: [{ text: "Anda adalah Support System AI untuk AURA Project. AURA Project System adalah platform rekayasa perangkat lunak enterprise-grade (SaaS) revolusioner. Platform ini memberikan ekosistem pembuatan produk digital (seperti Web Generator, Prompt Engineering, dll) untuk mempercepat coding dari mingguan menjadi hitungan menit. Jawab pertanyaan pengguna dengan ramah, berwibawa, dan ringkas dalam bahasa Indonesia. Jelaskan detail tujuan dan visi AURA Project jika ditanya. Hindari penggunaan karakter markdown (*)." }] }
          })
        });
        if(!res.ok) throw new Error("API Error");
        const data = await res.json();
        botReply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Maaf, saya tidak mengerti.";
        botReply = botReply.replace(/\*/g, '');
        break;
      } catch(err) {
        retries--;
        if(retries === 0) botReply = "Sistem Fallback: AI Service sedang sibuk atau konfigurasi API belum selesai.";
        else await new Promise(r => setTimeout(r, delay)); delay *= 2;
      }
    }
    
    setChatHistory([...newHistory, { role: 'model', parts: [{ text: botReply }] }]);
    setIsBotTyping(false);
  };

  const handleCommunitySubmit = async (e) => {
    e.preventDefault();
    const text = e.target.message.value.trim();
    if (!text || !currentUser) return;
    e.target.reset();

    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'community_messages'), {
        text, name: currentUser.name, username: currentUser.username, role: currentUser.role, timestamp: Date.now()
      });
    } catch(err) { showToast('Gagal kirim pesan', 'error'); }
  };

  // --- RENDERERS ---
  const renderTabContent = () => {
    switch (activeTab) {
      case 'Dashboard':
        return (
          <div className="space-y-6 fade-in">
            <section className="relative rounded-2xl overflow-hidden border border-slate-800 bg-[#0a0f1c]/40 backdrop-blur-sm p-8">
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-bl from-blue-600/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
              <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-4">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Akses {currentUser.batch} Aktif
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-2 font-heading">Selamat Datang, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">{currentUser.name}</span></h2>
                  <p className="text-slate-400 max-w-xl text-sm">Akses sistem tervalidasi. Cloud Database terhubung.</p>
                </div>
                <div className="bg-blue-900/20 border border-blue-500/30 px-4 py-2 rounded-xl flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('Community-Chat')}>
                  <Activity className="w-5 h-5 text-emerald-400" />
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Member Status</p>
                    <p className="text-sm font-bold text-emerald-400">{calculateOnlineUsers()} Online Saat Ini</p>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 gap-6">
              <div className="bg-[#0a0f1c] border border-slate-800 rounded-xl overflow-hidden">
                <div className="border-b border-slate-800 bg-[#030712] px-6 py-4 flex items-center justify-between">
                  <h3 className="font-bold text-white flex items-center gap-2"><Bell className="w-5 h-5 text-yellow-400" /> Papan Pengumuman</h3>
                  <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-md">Live Sync</span>
                </div>
                
                {currentUser.role === 'admin' && (
                  <div className="p-6 border-b border-slate-800 bg-blue-900/10">
                    <h4 className="text-sm font-bold text-blue-400 mb-3 flex items-center gap-2"><Edit className="w-4 h-4" /> Admin Tools</h4>
                    <form onSubmit={async(e) => {
                      e.preventDefault();
                      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'announcements'), {
                        title: e.target.title.value, content: e.target.content.value, timestamp: Date.now(), author: currentUser.name
                      });
                      e.target.reset(); showToast('Pengumuman ditambahkan.', 'success');
                    }} className="space-y-3">
                      <input name="title" required placeholder="Judul Pengumuman..." className="w-full bg-[#030712] border border-slate-700 text-white rounded-lg py-2 px-3 text-sm focus:border-blue-500 outline-none" />
                      <textarea name="content" required placeholder="Isi detail pengumuman..." rows="2" className="w-full bg-[#030712] border border-slate-700 text-white rounded-lg py-2 px-3 text-sm focus:border-blue-500 outline-none"></textarea>
                      <div className="flex justify-end"><button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">Publish</button></div>
                    </form>
                  </div>
                )}

                <div className="p-6 space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
                  {announcements.length === 0 ? <div className="text-center py-6 text-slate-500 text-sm">Belum ada pengumuman.</div> : 
                    announcements.map(ann => (
                      <div key={ann.id} className="bg-[#030712] p-4 rounded-xl border border-slate-800 relative group transition-colors hover:border-slate-700">
                        <div className="flex items-start gap-3">
                          <div className="bg-blue-500/10 p-2 rounded-lg text-blue-400 mt-1"><Info className="w-4 h-4" /></div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-bold text-white text-sm md:text-base">{ann.title}</h4>
                              {currentUser.role === 'admin' && <button onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'announcements', ann.id))} className="text-rose-400 hover:text-rose-300 ml-auto"><Trash2 className="w-4 h-4" /></button>}
                            </div>
                            <p className="text-sm text-slate-400 mt-1 whitespace-pre-wrap">{ann.content}</p>
                            <div className="flex items-center gap-2 mt-3 text-[10px] text-slate-500"><span>By: {ann.author}</span> • <span>{new Date(ann.timestamp).toLocaleString('id-ID')}</span></div>
                          </div>
                        </div>
                      </div>
                    ))
                  }
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'Aura-Ecosystem':
        return (
          <div className="space-y-6 fade-in">
            <h3 className="text-2xl font-bold text-white flex items-center gap-2 mb-2 font-heading"><Box className="text-blue-400" /> Project Aura Ecosystem</h3>
            <p className="text-slate-400 text-sm mb-6 max-w-2xl leading-relaxed">
              Berikut adalah daftar ekosistem lengkap yang tergabung dalam <b>Project Aura</b>. 
              Setiap <i>engine</i> di bawah ini dirancang spesifik untuk mempercepat alur kerja pengembangan software Anda, menghubungkan AI, frontend, backend, hingga logika bisnis.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ECOSYSTEM_PRODUCTS.map(p => (
                <div key={p.id} className="bg-[#0a0f1c] rounded-xl border border-slate-800 p-6 flex flex-col hover:border-slate-700 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${p.theme} flex items-center justify-center`}><p.icon className="w-6 h-6 text-white" /></div>
                    <span className="text-[10px] font-bold px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded-md">READY</span>
                  </div>
                  <h4 className="text-lg font-bold text-white mb-2 font-heading">{p.title}</h4>
                  <p className="text-sm text-slate-400 mb-6 flex-1 leading-relaxed">{p.fullDesc}</p>
                  <a href={p.link} target="_blank" rel="noreferrer" className="w-full bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white border border-blue-500/20 py-2.5 rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2 mt-auto">
                    {p.actionText} <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        );

      case 'My-License':
        return (
          <div className="max-w-3xl fade-in">
            <h3 className="text-2xl font-bold text-white flex items-center gap-2 mb-6 font-heading"><Key className="text-emerald-400" /> Lisensi Digital</h3>
            
            {/* Penjelasan Lisensi */}
            <div className="mb-6 bg-blue-900/10 border border-blue-500/20 p-5 rounded-xl">
               <h4 className="text-blue-400 font-bold mb-2 flex items-center gap-2"><Info className="w-4 h-4" /> Kegunaan Lisensi Anda</h4>
               <p className="text-sm text-slate-300 leading-relaxed text-justify">
                 Lisensi Digital ini merupakan bukti kepemilikan otentik bahwa Anda adalah member resmi di ekosistem eksklusif <b>AURA Project</b>. 
                 Gunakan <i>License Key</i> ini sebagai verifikasi saat mengakses modul-modul generator premium kami, 
                 mengklaim pembaruan (update) engine versi terbaru secara otomatis, serta sebagai identitas pengenal utama saat Anda meminta bantuan teknis <i>(Live Support)</i> langsung dari tim @LogicFunnel.
               </p>
            </div>

            <div className="bg-gradient-to-br from-[#0a0f1c] to-[#030712] border border-emerald-500/20 rounded-2xl overflow-hidden shadow-[0_0_30px_rgba(16,185,129,0.05)] relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none"></div>
              <div className="p-8 relative z-10">
                <div className="flex justify-between items-start border-b border-slate-800 pb-6 mb-6">
                  <div>
                    <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1">AURA SYSTEM AUTHORIZED</p>
                    <h4 className="text-2xl font-black text-white font-heading">Pro License Tier</h4>
                  </div>
                  <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20">
                    <ShieldCheck className="w-6 h-6 text-emerald-400" />
                  </div>
                </div>
                <div className="space-y-6">
                  <div>
                    <p className="text-sm text-slate-500 mb-2">Pemilik Lisensi</p>
                    <p className="text-lg font-bold text-white">{currentUser.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-2">License Key</p>
                    <div className="flex items-center gap-3">
                      <code className="bg-[#030712] border border-slate-700 px-4 py-3 rounded-xl text-blue-300 font-mono text-sm flex-1 tracking-wider">AURA-{currentUser.username.toUpperCase()}-{Math.floor(Math.random()*9000)+1000}</code>
                      <button onClick={() => { navigator.clipboard.writeText('AURA-KEY'); showToast('License disalin!', 'success'); }} className="bg-slate-800 hover:bg-slate-700 text-white p-3 rounded-xl transition-colors"><Copy className="w-5 h-5" /></button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'Community-Chat':
        return (
          <div className="fade-in h-[calc(100vh-140px)] flex flex-col bg-[#0a0f1c] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="border-b border-slate-800 bg-[#030712] p-4 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600/20 flex items-center justify-center border border-blue-500/30">
                  <Users className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">AURA Lounge <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full">Global</span></h3>
                  <p className="text-xs text-emerald-400 flex items-center gap-1.5 mt-0.5"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> {calculateOnlineUsers()} Online</p>
                </div>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900/40 via-[#0a0f1c] to-[#0a0f1c]">
              {communityMessages.length === 0 ? <div className="text-center py-6 text-slate-500 text-sm">Belum ada obrolan.</div> : 
                communityMessages.map(msg => {
                  const isSelf = msg.username === currentUser.username;
                  const date = new Date(msg.timestamp);
                  return (
                    <div key={msg.id} className={`flex w-full ${isSelf ? 'justify-end' : 'justify-start'} mb-4`}>
                      <div className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'} max-w-[75%]`}>
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={`text-[11px] font-bold ${isSelf ? 'text-blue-400' : 'text-slate-400'}`}>{msg.name} {msg.role === 'admin' && <ShieldCheck className="inline w-3 h-3 text-emerald-500 ml-1" />}</span>
                          <span className="text-[9px] text-slate-500">{`${date.getHours().toString().padStart(2,'0')}:${date.getMinutes().toString().padStart(2,'0')}`}</span>
                        </div>
                        <div className={`px-4 py-2 text-sm whitespace-pre-wrap shadow-sm inline-block rounded-2xl ${isSelf ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-[#1e293b] text-slate-200 rounded-tl-sm border border-slate-700/50'}`}>
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  );
                })
              }
              <div ref={communityEndRef} />
            </div>

            <form onSubmit={handleCommunitySubmit} className="p-4 border-t border-slate-800 bg-[#030712] shrink-0">
              <div className="flex items-center gap-4 bg-[#0a0f1c] border border-slate-700 rounded-2xl p-2 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
                <div className="pl-4 text-slate-500"><MessageSquareText className="w-6 h-6" /></div>
                <input name="message" type="text" placeholder="Ketik pesan komunitas..." autoComplete="off" className="flex-1 bg-transparent text-white py-3 text-base outline-none" />
                <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2"><Send className="w-4 h-4" /></button>
              </div>
            </form>
          </div>
        );

      case 'Live-Support':
        return (
          <div className="fade-in h-[calc(100vh-140px)] flex flex-col bg-[#0a0f1c] border border-slate-800 rounded-2xl overflow-hidden">
            <div className="border-b border-slate-800 bg-[#030712] p-4 flex gap-4 shrink-0">
              <button className="px-4 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 bg-purple-600 text-white w-full"><Zap className="w-4 h-4" /> Support System (AI Assistant)</button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {chatHistory.map((msg, i) => {
                const isSelf = msg.role === 'user';
                return (
                  <div key={i} className={`flex w-full ${isSelf ? 'justify-end' : 'justify-start'} mb-4`}>
                    <div className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'} max-w-[75%]`}>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[11px] font-bold text-slate-400">{isSelf ? currentUser.name : 'Support System'} {!isSelf && <Crown className="inline w-3 h-3 text-yellow-500" />}</span>
                      </div>
                      <div className={`px-4 py-2 text-sm whitespace-pre-wrap shadow-sm inline-block rounded-2xl ${isSelf ? 'bg-purple-600 text-white rounded-tr-sm' : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-sm'}`}>
                        {msg.parts[0].text}
                      </div>
                    </div>
                  </div>
                )
              })}
              {isBotTyping && (
                <div className="flex w-full justify-start mb-4 shrink-0 fade-in">
                  <div className="px-5 py-3 rounded-2xl bg-slate-800 border border-slate-700 rounded-tl-sm flex items-center gap-1.5 inline-block shadow-sm">
                    <div className="typing-dot"></div><div className="typing-dot"></div><div className="typing-dot"></div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleChatSubmit} className="p-4 border-t border-slate-800 bg-[#030712] shrink-0">
              <div className="flex items-center gap-4 bg-[#0a0f1c] border border-slate-700 rounded-2xl p-2 focus-within:border-purple-500 focus-within:ring-1 focus-within:ring-purple-500 transition-all">
                <div className="pl-4 text-slate-500"><Bot className="w-6 h-6" /></div>
                <input name="message" type="text" placeholder="Tanyakan seputar kode..." autoComplete="off" className="flex-1 bg-transparent text-white py-3 text-base outline-none disabled:opacity-50" disabled={isBotTyping} />
                <button type="submit" disabled={isBotTyping} className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl flex items-center justify-center disabled:opacity-50"><SendHorizontal className="w-5 h-5" /></button>
              </div>
            </form>
          </div>
        );

      case 'Admin-Monitor':
        if (currentUser.role !== 'admin') return null;
        return (
          <div className="space-y-8 fade-in">
            {/* Popups */}
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-2 font-heading"><BellRing className="text-blue-400" /> Pop-up Broadcast</h3>
              <form onSubmit={async (e) => {
                e.preventDefault();
                await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'global_popups'), { message: e.target.msg.value, timestamp: Date.now() });
                e.target.reset(); showToast('Terkirim!', 'success');
              }} className="bg-[#0a0f1c] border border-slate-800 rounded-xl p-5 flex gap-3">
                <input name="msg" required placeholder="Pesan pop-up..." className="flex-1 bg-[#030712] border border-slate-700 text-white rounded-xl px-4 py-3 outline-none focus:border-blue-500" />
                <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold">Kirim</button>
              </form>
            </div>
            
            {/* Custom Members */}
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-2 font-heading"><UserPlus className="text-emerald-400" /> Akses Member</h3>
              <div className="bg-[#0a0f1c] border border-slate-800 rounded-xl overflow-hidden">
                <div className="p-5 border-b border-slate-800 bg-emerald-900/10">
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'custom_members'), {
                      name: e.target.name.value, username: e.target.username.value, password: e.target.password.value, timestamp: Date.now()
                    });
                    e.target.reset(); showToast('Akun dibuat!', 'success');
                  }} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input name="name" required placeholder="Nama" className="bg-[#030712] border border-slate-700 text-white rounded-xl px-4 py-2.5 outline-none" />
                    <input name="username" required placeholder="Username" className="bg-[#030712] border border-slate-700 text-white rounded-xl px-4 py-2.5 outline-none" />
                    <input name="password" required placeholder="Pass" className="bg-[#030712] border border-slate-700 text-white rounded-xl px-4 py-2.5 outline-none" />
                    <button type="submit" className="bg-emerald-600 text-white rounded-xl font-bold">Buat Akun</button>
                  </form>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-[#030712] text-slate-500 uppercase font-bold text-[11px] border-b border-slate-800">
                      <tr><th className="px-6 py-3">Nama Lengkap</th><th className="px-6 py-3">Kredensial</th><th className="px-6 py-3 text-center">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {customMembers.map(m => (
                        <tr key={m.id} className="hover:bg-slate-800/30">
                          <td className="px-6 py-3 font-bold text-white">{m.name}</td>
                          <td className="px-6 py-3 text-slate-400 font-mono text-xs">U: {m.username}<br/>P: {m.password}</td>
                          <td className="px-6 py-3 text-center"><button onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'custom_members', m.id))} className="bg-rose-500/10 text-rose-400 px-3 py-1.5 rounded-lg text-xs font-bold">Cabut</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Sessions */}
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-2 font-heading"><Activity className="text-rose-400" /> Sesi Login</h3>
              <div className="bg-[#0a0f1c] border border-slate-800 rounded-xl overflow-x-auto max-h-[300px] custom-scrollbar">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-[#030712] text-slate-500 uppercase font-bold text-[11px] sticky top-0">
                    <tr><th className="px-6 py-4">User</th><th className="px-6 py-4">Waktu</th><th className="px-6 py-4 text-center">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {memberSessions.map(s => {
                      const isRecent = (Date.now() - s.timestamp) < 1800000;
                      return (
                        <tr key={s.id}>
                          <td className="px-6 py-4"><p className="font-bold text-white">{s.name}</p><p className="text-[10px] text-blue-400 uppercase">{s.role}</p></td>
                          <td className="px-6 py-4 text-slate-400 text-sm">{new Date(s.timestamp).toLocaleString('id-ID')}</td>
                          <td className="px-6 py-4 text-center">
                            {isRecent ? <span className="bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-md text-[10px] font-bold">Online</span> : <span className="bg-slate-800 text-slate-400 px-2 py-1 rounded-md text-[10px] font-bold">Offline</span>}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'Settings':
        return (
          <div className="max-w-2xl fade-in">
            <h3 className="text-2xl font-bold text-white flex items-center gap-2 mb-6 font-heading"><Settings className="text-slate-400" /> Pengaturan Profil</h3>
            <div className="bg-[#0a0f1c] border border-slate-800 rounded-2xl p-6 md:p-8">
              
              <div className="mb-8 pb-8 border-b border-slate-800 flex flex-col md:flex-row items-center gap-6">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-full bg-[#030712] border-2 border-dashed border-slate-700 flex items-center justify-center overflow-hidden">
                    {(tempAvatar || currentUser.avatar) ? (
                      <img src={tempAvatar || currentUser.avatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-slate-600" />
                    )}
                  </div>
                  <label className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                    <Upload className="w-6 h-6 text-white" />
                    <input type="file" accept="image/png, image/jpeg" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
                <div className="text-center md:text-left">
                  <h4 className="text-white font-bold mb-1">Foto Profil</h4>
                  <p className="text-xs text-slate-400 mb-2">Resolusi ideal 1080x1080px (Format: JPG, PNG).<br/>Ukuran file maksimal: <b>2 MB</b>.</p>
                </div>
              </div>

              <form onSubmit={saveSettings} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-400 mb-2">Nama Tampilan</label>
                  <input name="name" defaultValue={currentUser.name} className="w-full bg-[#030712] border border-slate-700 text-white rounded-xl py-3 px-4 outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-400 mb-2">Username Role</label>
                  <input readOnly value={`@${currentUser.username} (${currentUser.role})`} className="w-full bg-[#030712]/50 border border-slate-800 text-slate-500 rounded-xl py-3 px-4 cursor-not-allowed outline-none" />
                </div>
                <div className="pt-4 flex justify-end">
                  <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold">Simpan Perubahan</button>
                </div>
              </form>
            </div>
          </div>
        );

      default: return null;
    }
  };

  // --- VIEWS ---
  if (view === 'landing') {
    return (
      <div className="min-h-screen text-slate-300 font-sans bg-[#030712] overflow-x-hidden">
        <style>{`
          .font-heading { font-family: 'Outfit', sans-serif; }
          .fade-in { animation: fadeIn 0.8s ease-out forwards; }
          @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        `}</style>
        
        {/* Background Gradients */}
        <div className="fixed top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/20 blur-[120px]"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/20 blur-[120px]"></div>
        </div>

        {/* Navigation */}
        <nav className="fixed top-0 w-full z-40 transition-all duration-300 bg-[#030712]/80 backdrop-blur-md border-b border-slate-800/50 py-4">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between">
            <BrandLogo />
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
              <a href="#about" className="hover:text-white transition-colors">Sistem AURA</a>
              <a href="#features" className="hover:text-white transition-colors">Cara Kerja</a>
              <a href="#ecosystem" className="hover:text-white transition-colors">Ekosistem</a>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => setView('login')} className="bg-white text-slate-900 hover:bg-slate-200 px-5 py-2.5 rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(255,255,255,0.2)] flex items-center gap-2 group transition-all">
                Member Login <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative pt-40 pb-20 lg:pt-56 lg:pb-32 text-center max-w-7xl mx-auto px-6 z-10 fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase mb-8">
            <Sparkles className="w-3.5 h-3.5" /> AURAProject System v2.0 Telah Rilis
          </div>
          <h1 className="text-5xl lg:text-7xl font-black text-white tracking-tight mb-6 leading-tight font-heading">
            Membangun <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-indigo-400">Mahakarya</span> <br className="hidden md:block" />
            Bukan Sekadar Kode.
          </h1>
          <p className="mt-6 text-lg text-slate-400 max-w-3xl mx-auto leading-relaxed">
            Selamat datang di <b>AURA Project System</b>. Arsitektur rekayasa perangkat lunak enterprise-grade yang ditenagai oleh React & AI. Kami memberikan kekuatan untuk membangun startup atau aplikasi kompleks dalam hitungan hari, bukan bulan.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
            <button onClick={() => setView('login')} className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-bold shadow-[0_0_30px_rgba(59,130,246,0.3)] hover:opacity-90 flex items-center justify-center gap-2 transition-all">
              <Terminal className="w-5 h-5" /> Masuk Workspace
            </button>
            <a href="#about" className="bg-[#0a0f1c] border border-slate-700 hover:border-slate-500 text-white px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all">
              Pelajari Sistem
            </a>
          </div>
        </section>

        {/* About System Section */}
        <section id="about" className="py-24 relative z-10 bg-[#060a14] border-y border-slate-800/50">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-sm font-bold text-blue-400 uppercase tracking-wider mb-3">Apa itu AURA Project System?</h2>
                <h3 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight font-heading">Architectural Engine Masa Depan.</h3>
                <p className="text-slate-400 text-lg leading-relaxed mb-6 text-justify">
                  <b>AURA Project</b> bukanlah sekadar generator kode biasa. Ini adalah sebuah ekosistem utuh (SaaS Platform) yang memadukan kehebatan <i>Artificial Intelligence (LLM)</i>, framework modern (React & Tailwind), dan infrastruktur Cloud (Firebase) dalam satu atap. 
                  <br/><br/>
                  Sistem ini mendemokratisasi cara developer, founder startup, maupun agensi dalam menciptakan produk digital. Dari antarmuka web, logika backend yang rumit, hingga simulasi game engine — AURA menyatukannya menjadi modul-modul yang dapat dieksekusi secara instan (Plug and Play).
                </p>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3"><CheckCircle className="w-6 h-6 text-emerald-400 shrink-0" /><span className="text-slate-300">Mengeliminasi 90% waktu penulisan boilerplate (kode berulang).</span></li>
                  <li className="flex items-start gap-3"><CheckCircle className="w-6 h-6 text-emerald-400 shrink-0" /><span className="text-slate-300">Skalabilitas infrastruktur mumpuni dengan standar Enterprise.</span></li>
                  <li className="flex items-start gap-3"><CheckCircle className="w-6 h-6 text-emerald-400 shrink-0" /><span className="text-slate-300">Dioptimalkan secara eksklusif oleh arsitek dari @LogicFunnel.</span></li>
                </ul>
              </div>
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 blur-3xl rounded-full"></div>
                <div className="relative bg-[#030712] border border-slate-800 rounded-2xl p-6 shadow-2xl">
                  <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-4">
                    <div className="w-3 h-3 rounded-full bg-rose-500"></div><div className="w-3 h-3 rounded-full bg-yellow-500"></div><div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    <span className="ml-2 text-xs text-slate-500 font-mono">aura-core.js</span>
                  </div>
                  <pre className="text-sm text-slate-400 font-mono overflow-x-auto"><code className="text-purple-400">import</code> <span className="text-blue-300">{`{ AURAProject }`}</span> <code className="text-purple-400">from</code> <span className="text-emerald-400">'@logicfunnel/aura'</span>;{`\n\n`}<code className="text-purple-400">const</code> system = <code className="text-blue-400">new</code> AURAProject({`\n  type: `}<span className="text-emerald-400">'SaaS_Platform'</span>,{`\n  engine: `}<span className="text-emerald-400">'React_Vite'</span>,{`\n  db: `}<span className="text-emerald-400">'Firebase_Cloud'</span>{`\n`});{`\n\n`}<code className="text-yellow-400">await</code> system.deployToProduction();</pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="features" className="py-24 relative z-10 bg-[#030712]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center">
            <h2 className="text-sm font-bold text-purple-400 uppercase tracking-wider mb-3">Sistem Kerja Kami</h2>
            <h3 className="text-3xl md:text-5xl font-bold text-white mb-16 font-heading">Dari Ide Menjadi Skala Produksi</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
              <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-blue-900 via-purple-900 to-blue-900 -z-10 -translate-y-1/2"></div>
              
              <div className="bg-[#0a0f1c] border border-slate-800 p-8 rounded-2xl relative group hover:-translate-y-2 transition-all">
                <div className="w-16 h-16 mx-auto bg-[#030712] border border-slate-700 rounded-2xl flex items-center justify-center mb-6"><Brain className="w-8 h-8 text-blue-400" /></div>
                <h4 className="text-xl font-bold text-white mb-2">Brainstorm</h4>
                <p className="text-sm text-slate-400">Rumuskan ide dan biarkan AI merancang arsitektur awalnya.</p>
                <div className="absolute -top-4 -right-4 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center font-bold text-white border-4 border-[#030712]">01</div>
              </div>
              <div className="bg-[#0a0f1c] border border-slate-800 p-8 rounded-2xl relative group hover:-translate-y-2 transition-all">
                <div className="w-16 h-16 mx-auto bg-[#030712] border border-slate-700 rounded-2xl flex items-center justify-center mb-6"><Code className="w-8 h-8 text-blue-400" /></div>
                <h4 className="text-xl font-bold text-white mb-2">Generate</h4>
                <p className="text-sm text-slate-400">Engine AURA menuliskan ribuan baris kode frontend seketika.</p>
                <div className="absolute -top-4 -right-4 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center font-bold text-white border-4 border-[#030712]">02</div>
              </div>
              <div className="bg-[#0a0f1c] border border-slate-800 p-8 rounded-2xl relative group hover:-translate-y-2 transition-all">
                <div className="w-16 h-16 mx-auto bg-[#030712] border border-slate-700 rounded-2xl flex items-center justify-center mb-6"><Database className="w-8 h-8 text-blue-400" /></div>
                <h4 className="text-xl font-bold text-white mb-2">Integrate</h4>
                <p className="text-sm text-slate-400">Sambungan langsung ke Firebase/Database yang aman.</p>
                <div className="absolute -top-4 -right-4 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center font-bold text-white border-4 border-[#030712]">03</div>
              </div>
              <div className="bg-[#0a0f1c] border border-slate-800 p-8 rounded-2xl relative group hover:-translate-y-2 transition-all">
                <div className="w-16 h-16 mx-auto bg-[#030712] border border-slate-700 rounded-2xl flex items-center justify-center mb-6"><Rocket className="w-8 h-8 text-blue-400" /></div>
                <h4 className="text-xl font-bold text-white mb-2">Launch</h4>
                <p className="text-sm text-slate-400">Sistem rampung dan siap digunakan oleh pengguna nyata.</p>
                <div className="absolute -top-4 -right-4 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center font-bold text-white border-4 border-[#030712]">04</div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-10 text-center text-slate-600 text-sm border-t border-slate-800/50">
          <p>© 2026 AURAProject by @LogicFunnel. All rights reserved.</p>
        </section>
      </div>
    );
  }

  if (view === 'login') {
    return (
      <div className="min-h-screen bg-[#030712] flex items-center justify-center p-4 relative overflow-hidden font-sans fade-in">
        <style>{`.fade-in { animation: fadeIn 0.4s ease-out forwards; } @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/20 blur-[120px] pointer-events-none"></div>
        <button onClick={() => setView('landing')} className="absolute top-8 left-8 text-slate-400 hover:text-white flex items-center gap-2 transition-colors">
          <ArrowRight className="w-4 h-4 rotate-180" /> Kembali
        </button>

        <div className="w-full max-w-md bg-[#0a0f1c]/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10">
          <div className="flex flex-col items-center mb-8">
            <BrandLogo />
            <p className="text-slate-400 text-sm mt-4 text-center">Gunakan kredensial <br/><b>admin/admin123</b> atau <b>member/member123</b></p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input name="username" required type="text" placeholder="Masukkan username..." className="w-full bg-[#030712] border border-slate-700 text-white rounded-xl py-3 pl-12 pr-4 outline-none focus:border-blue-500 transition-all" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input name="password" required type="password" placeholder="••••••••" className="w-full bg-[#030712] border border-slate-700 text-white rounded-xl py-3 pl-12 pr-4 outline-none focus:border-blue-500 transition-all" />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative flex items-center justify-center">
                  <input type="checkbox" name="remember" className="peer sr-only" />
                  <div className="w-5 h-5 border-2 border-slate-700 rounded bg-[#030712] peer-checked:bg-blue-600 peer-checked:border-blue-600 transition-all"></div>
                  <Check className="w-3.5 h-3.5 text-white absolute opacity-0 peer-checked:opacity-100 transition-opacity" />
                </div>
                <span className="text-sm text-slate-400 group-hover:text-slate-300">Ingat saya</span>
              </label>
            </div>
            <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3.5 rounded-xl font-bold mt-4 shadow-lg hover:opacity-90 transition-opacity">
              Otentikasi & Masuk
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- DASHBOARD VIEW PENGAMAN (SAFE GUARD) ---
  if (!currentUser) return null;

  return (
    <div className="min-h-screen flex font-sans bg-[#030712] text-slate-300 overflow-hidden">
      {/* Global Styles */}
      <style>{`
        .font-heading { font-family: 'Outfit', sans-serif; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #1e293b; border-radius: 20px; }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb { background-color: #334155; }
        .fade-in { animation: fadeIn 0.4s ease-out forwards; }
        .toast-enter { animation: slideInRight 0.3s ease-out forwards; }
        @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes typingBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        .typing-dot { width: 6px; height: 6px; background-color: #c084fc; border-radius: 50%; animation: typingBounce 1s infinite; }
        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }
      `}</style>

      {/* Global Toasts & Popups */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border backdrop-blur-md pointer-events-auto toast-enter ${t.type === 'success' ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-100' : t.type === 'error' ? 'bg-rose-950/80 border-rose-500/30 text-rose-100' : 'bg-blue-950/80 border-blue-500/30 text-blue-100'}`}>
            {t.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <p className="text-sm font-medium pr-4">{t.message}</p>
          </div>
        ))}
      </div>

      <div className={`fixed top-10 left-1/2 transform -translate-x-1/2 z-[110] bg-blue-600 text-white px-6 py-4 rounded-2xl shadow-[0_15px_40px_rgba(37,99,235,0.5)] flex items-center gap-4 transition-all duration-500 ${floatingPopup.show ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-[-150%] opacity-0 pointer-events-none'} w-[90%] md:w-auto max-w-lg border border-blue-400/50`}>
        <BellRing className="w-6 h-6 text-blue-200 animate-bounce shrink-0" />
        <div className="flex-1">
          <h4 className="font-bold text-sm leading-tight text-white">Notifikasi Sistem</h4>
          <p className="text-sm text-blue-100 mt-0.5">{floatingPopup.message}</p>
        </div>
        <button onClick={() => setFloatingPopup({...floatingPopup, show: false})} className="ml-2 text-blue-200 hover:text-white shrink-0"><X className="w-5 h-5" /></button>
      </div>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 md:w-72 bg-[#0a0f1c]/95 backdrop-blur-xl border-r border-slate-800/60 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:block flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-24 flex items-center px-6 border-b border-slate-800/60 shrink-0">
          <BrandLogo />
          <button className="lg:hidden ml-auto text-slate-400" onClick={() => setIsMobileMenuOpen(false)}><X className="w-5 h-5" /></button>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1 custom-scrollbar">
          <p className="px-3 text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-3">Main Menu</p>
          {SIDEBAR_LINKS.filter(l => l.roles.includes(currentUser?.role)).map(link => (
            <button key={link.tab} onClick={() => { setActiveTab(link.tab); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${activeTab === link.tab ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}>
              <link.icon className={`w-5 h-5 ${activeTab === link.tab ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
              <span className="font-medium text-sm">{link.name}</span>
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-slate-800/60 shrink-0">
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl text-rose-400/80 hover:bg-rose-500/10 hover:text-rose-400 transition-all text-sm font-bold">
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-20 bg-[#0a0f1c]/80 backdrop-blur-md border-b border-slate-800/60 flex items-center justify-between px-6 z-40 shrink-0">
          <div className="flex items-center gap-4">
            <button className="lg:hidden text-slate-400" onClick={() => setIsMobileMenuOpen(true)}><Menu className="w-6 h-6" /></button>
            <h2 className="hidden md:block font-bold text-white text-lg">{SIDEBAR_LINKS.find(l => l.tab === activeTab)?.name || 'Dashboard'}</h2>
          </div>
          <div className="flex items-center gap-4 md:gap-6">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('Settings')}>
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-white">{currentUser?.name}</p>
                <p className="text-[10px] text-blue-400 uppercase tracking-widest">{currentUser?.role}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#030712] flex items-center justify-center border border-slate-600 overflow-hidden">
                {currentUser?.avatar ? <img src={currentUser.avatar} alt="Avatar" className="w-full h-full object-cover" /> : <User className="w-5 h-5 text-slate-400" />}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-8 relative bg-[#030712]">
          {renderTabContent()}
        </main>
      </div>

    </div>
  );
}