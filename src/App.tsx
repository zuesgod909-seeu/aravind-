/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useSpring, useMotionValue } from "motion/react";
import { 
  Menu, X, Github, Linkedin, Mail, LayoutDashboard, LogOut, User, Settings, Shield,
  Trash2, MessageSquare, Users, BarChart3, ArrowRight
} from "lucide-react";

// --- Custom Hooks ---

function useMousePosition() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return { mouseX, mouseY };
}

// --- Components ---

function CustomCursor() {
  const { mouseX, mouseY } = useMousePosition();
  const [isHovering, setIsHovering] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  useEffect(() => {
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("button, a, input, textarea")) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };
    
    const handleClick = (e: MouseEvent) => {
      const newRipple = { id: Date.now(), x: e.clientX, y: e.clientY };
      setRipples(prev => [...prev, newRipple]);
      setTimeout(() => {
        setRipples(prev => prev.filter(r => r.id !== newRipple.id));
      }, 1000);
    };

    window.addEventListener("mouseover", handleMouseOver);
    window.addEventListener("click", handleClick);
    return () => {
      window.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 w-8 h-8 border-2 border-zinc-900 rounded-full pointer-events-none z-[9999] mix-blend-difference hidden md:block"
        style={{ x: mouseX, y: mouseY, translateX: "-50%", translateY: "-50%" }}
        animate={{ 
          scale: isHovering ? 2 : 1, 
          backgroundColor: isHovering ? "rgba(0,0,0,1)" : "rgba(0,0,0,0)" 
        }}
        transition={{ type: "spring", stiffness: 150, damping: 20, mass: 0.5 }}
      />
      <motion.div
        className="fixed top-0 left-0 w-1.5 h-1.5 bg-zinc-900 rounded-full pointer-events-none z-[9999] mix-blend-difference hidden md:block"
        style={{ x: mouseX, y: mouseY, translateX: "-50%", translateY: "-50%" }}
      />
      <AnimatePresence>
        {ripples.map(ripple => (
          <motion.div
            key={ripple.id}
            initial={{ opacity: 0.5, scale: 0 }}
            animate={{ opacity: 0, scale: 4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="fixed top-0 left-0 w-4 h-4 border border-zinc-900 rounded-full pointer-events-none z-[9998] mix-blend-difference"
            style={{ left: ripple.x, top: ripple.y, translateX: "-50%", translateY: "-50%" }}
          />
        ))}
      </AnimatePresence>
    </>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return <motion.div className="fixed top-0 left-0 right-0 h-1 bg-zinc-900 origin-left z-[100]" style={{ scaleX }} />;
}

function Header() {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Services", path: "/services" },
    { name: "Projects", path: "/projects" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'h-16 glass shadow-sm' : 'h-24 bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
        <Link to="/" className="text-2xl font-display font-bold tracking-tighter">
          ARAVIND<span className="text-zinc-400">.CO</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.path} 
              to={link.path}
              className={`text-sm font-medium transition-colors hover:text-zinc-900 relative group ${location.pathname === link.path ? 'text-zinc-900' : 'text-zinc-500'}`}
            >
              {link.name}
              <span className={`absolute -bottom-1 left-0 h-0.5 bg-zinc-900 transition-all duration-300 ${location.pathname === link.path ? 'w-full' : 'w-0 group-hover:w-full'}`} />
            </Link>
          ))}
          {user ? (
            <div className="flex items-center gap-4 pl-4 border-l border-zinc-200">
              <Link to="/dashboard" className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
                <LayoutDashboard size={20} />
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="p-2 hover:bg-zinc-100 rounded-full text-zinc-900 transition-colors">
                  <Shield size={20} />
                </Link>
              )}
              <button onClick={logout} className="p-2 hover:bg-zinc-100 rounded-full text-zinc-500 transition-colors">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary py-2 text-sm">Login</Link>
          )}
        </nav>

        {/* Mobile Toggle */}
        <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-20 left-0 right-0 bg-white border-b border-zinc-200 p-4 flex flex-col gap-4"
          >
            {navLinks.map((link) => (
              <Link 
                key={link.path} 
                to={link.path} 
                onClick={() => setIsMenuOpen(false)}
                className="text-lg font-medium"
              >
                {link.name}
              </Link>
            ))}
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="text-lg font-medium">Dashboard</Link>
                {user.role === 'admin' && <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="text-lg font-medium">Admin</Link>}
                <button onClick={() => { logout(); setIsMenuOpen(false); }} className="text-lg font-medium text-left">Logout</button>
              </>
            ) : (
              <Link to="/login" onClick={() => setIsMenuOpen(false)} className="btn-primary text-center">Login</Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-zinc-900 text-white py-20 mt-20">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-2">
          <h2 className="text-2xl font-display font-bold mb-6 tracking-tighter">ARAVIND COMPANY</h2>
          <p className="text-zinc-400 max-w-sm mb-8">
            Building modern digital experiences with precision and passion. 
            Specializing in full-stack web development and UI/UX design.
          </p>
          <div className="flex gap-4">
            <motion.a 
              whileHover={{ y: -5, scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              href="#" 
              className="p-2 bg-zinc-800 rounded-full hover:bg-zinc-700 transition-colors"
            >
              <Github size={20} />
            </motion.a>
            <motion.a 
              whileHover={{ y: -5, scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              href="#" 
              className="p-2 bg-zinc-800 rounded-full hover:bg-zinc-700 transition-colors"
            >
              <Linkedin size={20} />
            </motion.a>
            <motion.a 
              whileHover={{ y: -5, scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              href="#" 
              className="p-2 bg-zinc-800 rounded-full hover:bg-zinc-700 transition-colors"
            >
              <Mail size={20} />
            </motion.a>
          </div>
        </div>
        <div>
          <h3 className="font-bold mb-6">Quick Links</h3>
          <ul className="space-y-4 text-zinc-400">
            <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link to="/services" className="hover:text-white transition-colors">Services</Link></li>
            <li><Link to="/projects" className="hover:text-white transition-colors">Projects</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold mb-6">Contact</h3>
          <ul className="space-y-4 text-zinc-400">
            <li>hello@aravind.co</li>
            <li>+1 (555) 000-0000</li>
            <li>San Francisco, CA</li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 mt-20 pt-8 border-t border-zinc-800 text-zinc-500 text-sm flex flex-col md:flex-row justify-between gap-4">
        <p>© 2026 Aravind Company. All rights reserved.</p>
        <div className="flex gap-8">
          <a href="#" className="hover:text-white">Privacy Policy</a>
          <a href="#" className="hover:text-white">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
}

// --- Pages ---

function Home() {
  const [text, setText] = useState("");
  const fullText = "CRAFTING DIGITAL EXCELLENCE.";
  
  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      setText(fullText.slice(0, i));
      i++;
      if (i > fullText.length) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-20"
    >
      {/* Hero */}
      <section className="min-h-[90vh] flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
        <motion.div
          animate={{ 
            background: [
              "radial-gradient(circle at 50% 50%, rgba(24, 24, 27, 0.05) 0%, transparent 50%)",
              "radial-gradient(circle at 60% 40%, rgba(24, 24, 27, 0.05) 0%, transparent 50%)",
              "radial-gradient(circle at 40% 60%, rgba(24, 24, 27, 0.05) 0%, transparent 50%)",
              "radial-gradient(circle at 50% 50%, rgba(24, 24, 27, 0.05) 0%, transparent 50%)"
            ] 
          }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute inset-0 pointer-events-none"
        />
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-10"
        >
          <motion.span 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="px-4 py-1.5 bg-zinc-100 rounded-full text-xs font-bold tracking-widest uppercase mb-8 inline-block"
          >
            Web Developer & Designer
          </motion.span>
          <h1 className="text-5xl md:text-8xl font-display font-bold tracking-tighter mb-8 leading-[0.9] min-h-[1.8em] md:min-h-[2.7em]">
            {text}<span className="animate-pulse">|</span>
          </h1>
          <p className="text-xl text-zinc-500 max-w-2xl mx-auto mb-12">
            We build high-performance web applications that help businesses scale 
            and succeed in the digital age.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link to="/projects" className="btn-primary flex items-center gap-2 group">
                View Projects <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link to="/contact" className="btn-secondary">Get in Touch</Link>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Featured Projects Preview */}
      <section className="py-32 bg-zinc-100">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex justify-between items-end mb-16"
          >
            <div>
              <h2 className="text-4xl font-display font-bold tracking-tight">Featured Work</h2>
              <p className="text-zinc-500 mt-2">A selection of our recent projects.</p>
            </div>
            <Link to="/projects" className="text-sm font-bold underline underline-offset-8 hover:text-zinc-500 transition-colors">View All</Link>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {[1, 2].map((i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.2 }}
                whileHover={{ y: -15 }}
                className="group relative bg-white rounded-[2rem] overflow-hidden border border-zinc-200 shadow-sm hover:shadow-xl transition-all duration-500"
              >
                <div className="overflow-hidden aspect-video">
                  <motion.img 
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.6 }}
                    src={`https://picsum.photos/seed/project${i}/800/600`} 
                    alt="Project" 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-10">
                  <h3 className="text-2xl font-bold mb-3">Modern E-commerce</h3>
                  <p className="text-zinc-500 mb-6 leading-relaxed">Full-stack solution for luxury brands with seamless user experience.</p>
                  <div className="flex gap-2">
                    <span className="px-4 py-1.5 bg-zinc-100 rounded-full text-[10px] font-bold uppercase tracking-wider">React</span>
                    <span className="px-4 py-1.5 bg-zinc-100 rounded-full text-[10px] font-bold uppercase tracking-wider">Node.js</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </motion.div>
  );
}

function About() {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="pt-40 max-w-3xl mx-auto px-4"
    >
      <h1 className="text-6xl font-display font-bold tracking-tight mb-12">About Aravind.</h1>
      <div className="prose prose-zinc lg:prose-xl">
        <motion.p 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-2xl text-zinc-600 leading-relaxed mb-12"
        >
          I am a passionate web developer with over 5 years of experience in building 
          scalable and performant web applications. My journey started with a curiosity 
          for how things work on the internet, which led me to master the full stack.
        </motion.p>
        <h2 className="text-3xl font-bold mt-20 mb-8">Skills & Expertise</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {['React / Next.js', 'Node.js / Express', 'TypeScript', 'MongoDB / SQL', 'Tailwind CSS', 'UI/UX Design'].map((skill, i) => (
            <motion.div 
              key={skill}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.02, borderColor: '#18181b' }}
              className="p-6 bg-white border border-zinc-200 rounded-2xl font-medium shadow-sm transition-all"
            >
              {skill}
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function Services() {
  const services = [
    { title: "Web Development", desc: "Custom web applications built with modern frameworks and high-performance code.", icon: <LayoutDashboard /> },
    { title: "UI/UX Design", desc: "User-centric designs that convert and engage, focusing on intuitive user journeys.", icon: <Settings /> },
    { title: "E-commerce", desc: "Scalable online stores with secure payment integration and inventory management.", icon: <BarChart3 /> },
    { title: "Consulting", desc: "Technical strategy, architecture planning, and performance optimization.", icon: <Users /> },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="pt-40 max-w-7xl mx-auto px-4 pb-32"
    >
      <h1 className="text-6xl font-display font-bold tracking-tight mb-16">Services.</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {services.map((s, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -10, borderColor: '#18181b' }}
            className="p-10 bg-white border border-zinc-200 rounded-[2.5rem] shadow-sm transition-all group"
          >
            <motion.div 
              whileHover={{ rotate: 10, scale: 1.1 }}
              className="mb-8 p-4 bg-zinc-100 rounded-2xl w-fit group-hover:bg-zinc-900 group-hover:text-white transition-colors"
            >
              {s.icon}
            </motion.div>
            <h3 className="text-2xl font-bold mb-4">{s.title}</h3>
            <p className="text-zinc-500 leading-relaxed">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function Projects() {
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => setProjects(data));
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-40 max-w-7xl mx-auto px-4 pb-32"
    >
      <h1 className="text-6xl font-display font-bold tracking-tight mb-16">Selected Projects.</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
        {projects.map((p, i) => (
          <motion.div 
            key={p.id}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className="group"
          >
            <div className="aspect-video bg-zinc-100 rounded-[2.5rem] overflow-hidden mb-8 border border-zinc-200 shadow-sm group-hover:shadow-2xl transition-all duration-700">
              <motion.img 
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.8 }}
                src={p.image} 
                alt={p.title} 
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" 
                referrerPolicy="no-referrer" 
              />
            </div>
            <div className="px-4">
              <h3 className="text-3xl font-bold mb-3 group-hover:translate-x-2 transition-transform duration-500">{p.title}</h3>
              <p className="text-zinc-500 text-lg mb-6 leading-relaxed max-w-xl">{p.description}</p>
              <div className="flex flex-wrap gap-2">
                {p.tech.split(',').map((t: string) => (
                  <span key={t} className="px-5 py-2 bg-zinc-100 rounded-full text-[10px] font-bold uppercase tracking-widest">{t.trim()}</span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function Contact() {
  const [status, setStatus] = useState("");
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (res.ok) {
      setStatus("Message sent! We'll get back to you soon.");
      (e.target as HTMLFormElement).reset();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="pt-40 max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-20 pb-32"
    >
      <div>
        <motion.h1 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="text-6xl font-display font-bold tracking-tight mb-8"
        >
          Let's Talk.
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-2xl text-zinc-500 mb-12 leading-relaxed"
        >
          Have a project in mind? Looking to hire? Or just want to say hi? 
          Fill out the form and I'll get back to you within 24 hours.
        </motion.p>
        <div className="space-y-8">
          <motion.div 
            whileHover={{ x: 10 }}
            className="flex items-center gap-6"
          >
            <div className="p-4 bg-zinc-100 rounded-2xl"><Mail size={24} /></div>
            <div>
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1">Email</p>
              <p className="text-xl font-medium">hello@aravind.co</p>
            </div>
          </motion.div>
        </div>
      </div>
      <motion.form 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
        onSubmit={handleSubmit} 
        className="space-y-8 bg-white p-12 rounded-[3rem] border border-zinc-200 shadow-sm"
      >
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase text-zinc-400 tracking-widest">Name</label>
            <input name="name" required className="w-full p-5 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-zinc-900 transition-all" />
          </div>
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase text-zinc-400 tracking-widest">Email</label>
            <input name="email" type="email" required className="w-full p-5 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-zinc-900 transition-all" />
          </div>
        </div>
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase text-zinc-400 tracking-widest">Subject</label>
          <input name="subject" required className="w-full p-5 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-zinc-900 transition-all" />
        </div>
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase text-zinc-400 tracking-widest">Message</label>
          <textarea name="message" rows={5} required className="w-full p-5 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-zinc-900 transition-all resize-none" />
        </div>
        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit" 
          className="btn-primary w-full py-5 text-lg"
        >
          Send Message
        </motion.button>
        {status && (
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-green-600 font-bold"
          >
            {status}
          </motion.p>
        )}
      </motion.form>
    </motion.div>
  );
}

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await res.json();
    if (res.ok) {
      login(result.token, result.user);
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="pt-40 max-w-md mx-auto px-4">
      <div className="bg-white p-8 rounded-3xl border border-zinc-200">
        <h1 className="text-3xl font-display font-bold tracking-tight mb-8">Login</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-zinc-400">Email</label>
            <input name="email" type="email" required className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-zinc-900 transition-colors" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-zinc-400">Password</label>
            <input name="password" type="password" required className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-zinc-900 transition-colors" />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" className="btn-primary w-full">Sign In</button>
        </form>
        <p className="mt-6 text-center text-zinc-500 text-sm">
          Don't have an account? <Link to="/register" className="text-zinc-900 font-bold">Register</Link>
        </p>
      </div>
    </div>
  );
}

function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await res.json();
    if (res.ok) {
      login(result.token, result.user);
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="pt-40 max-w-md mx-auto px-4">
      <div className="bg-white p-8 rounded-3xl border border-zinc-200">
        <h1 className="text-3xl font-display font-bold tracking-tight mb-8">Register</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-zinc-400">Full Name</label>
            <input name="name" required className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-zinc-900 transition-colors" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-zinc-400">Email</label>
            <input name="email" type="email" required className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-zinc-900 transition-colors" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-zinc-400">Password</label>
            <input name="password" type="password" required className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-zinc-900 transition-colors" />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" className="btn-primary w-full">Create Account</button>
        </form>
        <p className="mt-6 text-center text-zinc-500 text-sm">
          Already have an account? <Link to="/login" className="text-zinc-900 font-bold">Login</Link>
        </p>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user, token, login } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [status, setStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    if (user) {
      setFormData({ name: user.name, email: user.email });
    }
  }, [user]);

  if (!user) return <div className="pt-40 text-center">Loading...</div>;

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });
    
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      const result = await res.json();
      if (res.ok) {
        login(token!, result);
        setIsEditing(false);
        setStatus({ type: "success", message: "Profile updated successfully!" });
      } else {
        setStatus({ type: "error", message: result.message });
      }
    } catch (err) {
      setStatus({ type: "error", message: "Failed to update profile." });
    }
  };

  return (
    <div className="pt-40 max-w-7xl mx-auto px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-zinc-900 text-white rounded-full flex items-center justify-center text-3xl font-bold">
            {user.name[0]}
          </div>
          <div>
            <h1 className="text-4xl font-display font-bold tracking-tight">Welcome, {user.name}</h1>
            <p className="text-zinc-500">{user.email} • {user.role.toUpperCase()}</p>
          </div>
        </div>
        <button 
          onClick={() => setIsEditing(!isEditing)} 
          className="btn-secondary flex items-center gap-2"
        >
          {isEditing ? <X size={18} /> : <Settings size={18} />}
          {isEditing ? "Cancel" : "Edit Profile"}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {isEditing ? (
          <motion.div
            key="edit-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-md bg-white p-8 rounded-3xl border border-zinc-200 mb-12"
          >
            <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-zinc-400">Full Name</label>
                <input 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required 
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-zinc-900 transition-colors" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-zinc-400">Email Address</label>
                <input 
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required 
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-zinc-900 transition-colors" 
                />
              </div>
              <button type="submit" className="btn-primary w-full">Save Changes</button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {status.message && (
        <div className={`p-4 rounded-2xl mb-8 text-center font-medium ${status.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {status.message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-8 bg-white border border-zinc-200 rounded-3xl">
          <div className="mb-6 p-3 bg-zinc-100 rounded-2xl w-fit"><User /></div>
          <h3 className="text-xl font-bold mb-2">Profile Info</h3>
          <p className="text-zinc-500 mb-6">Manage your personal details and account settings.</p>
          <button onClick={() => setIsEditing(true)} className="btn-secondary w-full">Edit Profile</button>
        </div>
        <div className="p-8 bg-white border border-zinc-200 rounded-3xl">
          <div className="mb-6 p-3 bg-zinc-100 rounded-2xl w-fit"><MessageSquare /></div>
          <h3 className="text-xl font-bold mb-2">My Inquiries</h3>
          <p className="text-zinc-500 mb-6">Track your submitted messages and responses.</p>
          <button className="btn-secondary w-full">View History</button>
        </div>
        <div className="p-8 bg-white border border-zinc-200 rounded-3xl">
          <div className="mb-6 p-3 bg-zinc-100 rounded-2xl w-fit"><Settings /></div>
          <h3 className="text-xl font-bold mb-2">Security</h3>
          <p className="text-zinc-500 mb-6">Update your password and security preferences.</p>
          <button className="btn-secondary w-full">Manage Security</button>
        </div>
      </div>
    </div>
  );
}

function Admin() {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState<'users' | 'projects' | 'messages'>('users');
  const [data, setData] = useState<any[]>([]);
  const [stats, setStats] = useState({ users: 0, projects: 0, messages: 0 });

  useEffect(() => {
    if (user?.role !== 'admin') return;
    
    const fetchData = async () => {
      const endpoints = {
        users: '/api/admin/users',
        projects: '/api/projects',
        messages: '/api/messages'
      };
      
      const res = await fetch(endpoints[activeTab], {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await res.json();
      setData(result);

      // Fetch stats
      const [u, p, m] = await Promise.all([
        fetch('/api/admin/users', { headers: { 'Authorization': `Bearer ${token}` } }).then(r => r.json()),
        fetch('/api/projects').then(r => r.json()),
        fetch('/api/messages', { headers: { 'Authorization': `Bearer ${token}` } }).then(r => r.json())
      ]);
      setStats({ users: u.length, projects: p.length, messages: m.length });
    };

    fetchData();
  }, [activeTab, user, token]);

  if (user?.role !== 'admin') return <div className="pt-40 text-center">Access Denied.</div>;

  return (
    <div className="pt-40 max-w-7xl mx-auto px-4">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-5xl font-display font-bold tracking-tight">Admin Panel.</h1>
          <p className="text-zinc-500">Manage your website content and users.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="p-8 bg-zinc-900 text-white rounded-3xl">
          <p className="text-zinc-400 text-xs font-bold uppercase mb-2">Total Users</p>
          <p className="text-4xl font-display font-bold">{stats.users}</p>
        </div>
        <div className="p-8 bg-white border border-zinc-200 rounded-3xl">
          <p className="text-zinc-400 text-xs font-bold uppercase mb-2">Projects</p>
          <p className="text-4xl font-display font-bold">{stats.projects}</p>
        </div>
        <div className="p-8 bg-white border border-zinc-200 rounded-3xl">
          <p className="text-zinc-400 text-xs font-bold uppercase mb-2">Messages</p>
          <p className="text-4xl font-display font-bold">{stats.messages}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-8 border-b border-zinc-200 pb-4">
        {(['users', 'projects', 'messages'] as const).map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${activeTab === tab ? 'bg-zinc-900 text-white' : 'hover:bg-zinc-100'}`}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white border border-zinc-200 rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-zinc-50 border-b border-zinc-200">
            <tr>
              {activeTab === 'users' && (
                <>
                  <th className="p-6 text-xs font-bold uppercase text-zinc-400">Name</th>
                  <th className="p-6 text-xs font-bold uppercase text-zinc-400">Email</th>
                  <th className="p-6 text-xs font-bold uppercase text-zinc-400">Role</th>
                </>
              )}
              {activeTab === 'projects' && (
                <>
                  <th className="p-6 text-xs font-bold uppercase text-zinc-400">Title</th>
                  <th className="p-6 text-xs font-bold uppercase text-zinc-400">Tech</th>
                  <th className="p-6 text-xs font-bold uppercase text-zinc-400">Actions</th>
                </>
              )}
              {activeTab === 'messages' && (
                <>
                  <th className="p-6 text-xs font-bold uppercase text-zinc-400">From</th>
                  <th className="p-6 text-xs font-bold uppercase text-zinc-400">Subject</th>
                  <th className="p-6 text-xs font-bold uppercase text-zinc-400">Date</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {data.map((item: any) => (
              <tr key={item.id} className="border-b border-zinc-100 last:border-0">
                {activeTab === 'users' && (
                  <>
                    <td className="p-6 font-medium">{item.name}</td>
                    <td className="p-6 text-zinc-500">{item.email}</td>
                    <td className="p-6"><span className="px-2 py-1 bg-zinc-100 rounded text-[10px] font-bold uppercase">{item.role}</span></td>
                  </>
                )}
                {activeTab === 'projects' && (
                  <>
                    <td className="p-6 font-medium">{item.title}</td>
                    <td className="p-6 text-zinc-500">{item.tech}</td>
                    <td className="p-6">
                      <button className="text-red-500 hover:text-red-700"><Trash2 size={18} /></button>
                    </td>
                  </>
                )}
                {activeTab === 'messages' && (
                  <>
                    <td className="p-6 font-medium">{item.name} ({item.email})</td>
                    <td className="p-6 text-zinc-500">{item.subject}</td>
                    <td className="p-6 text-zinc-400 text-sm">{new Date(item.date).toLocaleDateString()}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AppContent() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col selection:bg-zinc-900 selection:text-white">
      <CustomCursor />
      <ScrollProgress />
      <Header />
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div key={location.pathname}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/admin" element={<Admin />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

