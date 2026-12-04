import React, { useState, useEffect, useRef } from 'react';
import { db, auth, provider } from '../../firebase'; 
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot } from 'firebase/firestore';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { trackEvent } from '../../track';
import { Send, LogIn, LogOut, Mail, MapPin, Lock } from 'lucide-react';
import { SiGithub, SiLinkedin, SiInstagram, SiWhatsapp, SiGoogle } from 'react-icons/si';

const Contact = () => {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const scrollRef = useRef();

  // 1. Cek Status Login User
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // 2. Ambil Data Chat Realtime (Hanya jika user login agar hemat resource)
  useEffect(() => {
    if (user) {
      const q = query(collection(db, "public_chat"), orderBy("createdAt", "asc"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        let msgs = [];
        snapshot.forEach((doc) => {
          msgs.push({ ...doc.data(), id: doc.id });
        });
        setMessages(msgs);
      });
      return () => unsubscribe();
    }
  }, [user]);

  // 3. Auto Scroll ke Bawah saat ada chat baru.
  // Hanya scroll kotak chat-nya sendiri. scrollIntoView() dulu ikut menggeser seluruh halaman
  // ke section Contact/footer setiap kali halaman dibuka, jadi hero tidak terlihat.
  useEffect(() => {
    const box = scrollRef.current?.parentElement;
    if (user && messages.length && box) box.scrollTop = box.scrollHeight;
  }, [messages, user]);

  // Fungsi Login
  const handleLogin = async () => {
    trackEvent('contact_login');
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login gagal:", error);
    }
  };

  // Fungsi Logout
  const handleLogout = async () => {
    await signOut(auth);
    setMessages([]); // Kosongkan chat local saat logout
  };

  // Fungsi Kirim Pesan
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (newMessage.trim() === "") return;

    await addDoc(collection(db, "public_chat"), {
      text: newMessage,
      name: user.displayName,
      photo: user.photoURL,
      uid: user.uid,
      createdAt: serverTimestamp()
    });
    setNewMessage("");
  };

  return (
    <div className="container mx-auto px-6 py-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-stretch">
        
        {/* --- BAGIAN KIRI: PUBLIC CHAT ROOM (BLUR SYSTEM) --- */}
        <div className="order-2 lg:order-1 h-[600px] relative">
          
          {/* Container Utama Chat */}
          <div className="absolute inset-0 bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            
            {/* Header Chat */}
            <div className="bg-zinc-800/80 backdrop-blur-md border-b border-white/5 p-4 flex justify-between items-center z-20">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                  <div className="absolute inset-0 w-3 h-3 rounded-full bg-green-500 blur-sm animate-pulse"></div>
                </div>
                <span className="text-sm font-mono text-zinc-300">Public Feedback Room</span>
              </div>
              
              {user && (
                <button 
                  onClick={handleLogout}
                  className="text-xs flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors bg-red-500/10 px-3 py-1.5 rounded-full"
                >
                  <LogOut size={12} /> Logout
                </button>
              )}
            </div>

            {/* AREA CHAT (Blur jika belum login) */}
            <div className={`flex-1 relative bg-black/50 overflow-hidden flex flex-col`}>
              
              {/* LAYAR BLUR / LOGIN OVERLAY */}
              {!user && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md transition-all duration-500">
                  <div className="p-8 text-center space-y-4 max-w-xs">
                    <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/10">
                      <Lock size={32} className="text-zinc-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Restricted Access</h3>
                    <p className="text-zinc-400 text-sm">
                      Login untuk melihat diskusi publik dan memberikan penilaian kinerja saya.
                    </p>
                    <button 
                      onClick={handleLogin}
                      className="mt-4 w-full flex items-center justify-center gap-3 bg-white text-black font-bold py-3 px-6 rounded-full hover:bg-zinc-200 transition-transform active:scale-95"
                    >
                      <SiGoogle /> Login with Google
                    </button>
                  </div>
                </div>
              )}

              {/* LIST PESAN (Hanya tampil jika user ada, tapi kita render di background biar efek blurnya kelihatan "hidup" kalau mau) */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {user ? (
                  messages.map((msg) => (
                    <div key={msg.id} className={`flex gap-3 ${msg.uid === user.uid ? 'flex-row-reverse' : ''}`}>
                      <img 
                        src={msg.photo || "https://api.dicebear.com/9.x/avataaars/svg?seed=Guest"} 
                        alt="avatar" 
                        className="w-8 h-8 rounded-full border border-white/10"
                      />
                      <div className={`max-w-[80%] space-y-1 ${msg.uid === user.uid ? 'items-end flex flex-col' : ''}`}>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-zinc-500 font-bold">{msg.name}</span>
                        </div>
                        <div className={`px-4 py-2 rounded-2xl text-sm leading-relaxed ${
                          msg.uid === user.uid 
                            ? 'bg-blue-600 text-white rounded-tr-none' 
                            : 'bg-zinc-800 text-zinc-300 rounded-tl-none border border-white/5'
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  // Dummy chat background for blur effect
                  <div className="opacity-20 space-y-6 select-none pointer-events-none">
                     <div className="flex gap-3"><div className="w-8 h-8 bg-zinc-700 rounded-full"></div><div className="w-48 h-10 bg-zinc-800 rounded-2xl"></div></div>
                     <div className="flex gap-3 flex-row-reverse"><div className="w-8 h-8 bg-zinc-700 rounded-full"></div><div className="w-32 h-10 bg-blue-900 rounded-2xl"></div></div>
                     <div className="flex gap-3"><div className="w-8 h-8 bg-zinc-700 rounded-full"></div><div className="w-64 h-16 bg-zinc-800 rounded-2xl"></div></div>
                  </div>
                )}
                <div ref={scrollRef}></div>
              </div>

              {/* INPUT AREA (Disable/Hide jika belum login) */}
              {user && (
                <div className="p-4 bg-zinc-900 border-t border-white/5">
                  <form onSubmit={handleSendMessage} className="relative flex items-center gap-2">
                    <input 
                      type="text" 
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Tulis pesan..."
                      className="w-full bg-black/50 border border-white/10 rounded-full pl-5 pr-12 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                    />
                    <button 
                      type="submit"
                      className="absolute right-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-500 transition-colors"
                    >
                      <Send size={16} />
                    </button>
                  </form>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* --- BAGIAN KANAN: CONTACT INFO (STATIC) --- */}
        <div className="order-1 lg:order-2 flex flex-col justify-center space-y-8 md:pl-10">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tighter mb-4">
              Community Hub
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              Bergabunglah dalam diskusi publik di samping. Berikan feedback, saran, atau sekadar menyapa teman-teman developer lainnya.
            </p>
          </div>

          <div className="space-y-6">
            <ContactItem 
              icon={<Mail size={20} />}
              label="Direct Email"
              value="muhammadrendykrisna@gmail.com"
              href="mailto:muhammadrendykrisna@gmail.com"
            />
            <ContactItem 
              icon={<SiWhatsapp size={20} />}
              label="Fast Response"
              value="+62 822 7537 3233"
              href="https://wa.me/6282275373233"
            />
            <ContactItem 
              icon={<MapPin size={20} />}
              label="Based In"
              value="Medan, Indonesia"
            />
          </div>

          <div className="pt-8 border-t border-white/10">
            <p className="text-sm text-zinc-500 mb-4 uppercase tracking-wider font-semibold">Social Media</p>
            <div className="flex gap-4">
              <SocialBtn icon={<SiGithub size={20} />} href="https://github.com/Rendkrisna19" />
              <SocialBtn icon={<SiLinkedin size={20} />} href="https://www.linkedin.com/in/rendy-krisna-27b6362a5/" />
              <SocialBtn icon={<SiInstagram size={20} />} href="https://www.instagram.com/renndydev/" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

// Sub-components
const ContactItem = ({ icon, label, value, href }) => (
  <div className="flex items-center gap-4 group">
    <div className="w-12 h-12 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center text-zinc-400 group-hover:text-white group-hover:border-white/30 transition-all duration-300">
      {icon}
    </div>
    <div>
      <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium">{label}</p>
      {href ? (
        <a href={href} className="text-zinc-200 font-medium hover:text-blue-400 transition-colors">
          {value}
        </a>
      ) : (
        <span className="text-zinc-200 font-medium">{value}</span>
      )}
    </div>
  </div>
);

const SocialBtn = ({ icon, href }) => (
  <a 
    href={href} 
    target="_blank" 
    rel="noreferrer"
    className="w-10 h-10 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 hover:scale-110 transition-all duration-300"
  >
    {icon}
  </a>
);

export default Contact;