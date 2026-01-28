
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, AssessmentResult } from '../types';
import { getDoctorResponse } from '../services/geminiService';

interface ConsultationModuleProps {
  assessment: AssessmentResult;
  onClose: () => void;
}

/**
 * CONSULTATION MODULE - CAMERA & EXPERT CHAT
 * This component provides the bridge between the health worker and the expert.
 * Feature: Low-resolution visual capture for remote diagnostics.
 */
export const ConsultationModule: React.FC<ConsultationModuleProps> = ({ assessment, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'doctor', text: 'Dr. Aris here. I have received the risk report. Please describe any specific visual concerns (swelling, discoloration, or rashes) or use the camera to show the area of concern.', timestamp: new Date() }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessingCapture, setIsProcessingCapture] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  /** 
   * CAMERA LOGIC: 
   * Activates low-res video stream (360p) for low-bandwidth simulation.
   */
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 480 },
          height: { ideal: 360 },
          frameRate: { ideal: 15 }
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      console.error("Camera access denied", err);
      alert("Please ensure you allow camera access in your browser settings for this feature.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      setCameraActive(false);
    }
  };

  /**
   * CAPTURE LOGIC:
   * Captures a 480x360 frame, compresses it, and sends it to the chat thread.
   */
  const captureAndSendImage = async () => {
    if (!videoRef.current || !canvasRef.current || isProcessingCapture) return;
    
    setIsProcessingCapture(true);
    setIsCapturing(true); // Triggers flash effect
    setTimeout(() => setIsCapturing(false), 150);

    const context = canvasRef.current.getContext('2d');
    if (!context) {
        setIsProcessingCapture(false);
        return;
    }

    const captureWidth = 480;
    const captureHeight = 360;
    canvasRef.current.width = captureWidth;
    canvasRef.current.height = captureHeight;
    context.drawImage(videoRef.current, 0, 0, captureWidth, captureHeight);
    
    const imageData = canvasRef.current.toDataURL('image/jpeg', 0.4);
    
    const userMsg: ChatMessage = { 
      role: 'worker', 
      text: 'Visual observation attached for review.', 
      imageUrl: imageData,
      timestamp: new Date() 
    };
    
    await sendManualMessage(userMsg);
    
    setShowConfirmation(true);
    // Auto-hide success message and release button cooldown
    setTimeout(() => {
      setShowConfirmation(false);
      setIsProcessingCapture(false);
    }, 2500);
  };

  const sendManualMessage = async (msg: ChatMessage) => {
    setMessages(prev => [...prev, msg]);
    setIsTyping(true);

    const docText = await getDoctorResponse(
      messages.concat(msg).map(m => ({ 
        role: m.role, 
        text: m.imageUrl ? `${m.text} [Visual Capture Attached]` : m.text 
      })),
      assessment.summary
    );

    setIsTyping(false);
    setMessages(prev => [...prev, { role: 'doctor', text: docText, timestamp: new Date() }]);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const userMsg: ChatMessage = { role: 'worker', text: inputText, timestamp: new Date() };
    setInputText('');
    await sendManualMessage(userMsg);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl">
      <div className="w-full max-w-5xl h-[90vh] glass-panel rounded-3xl overflow-hidden border border-cyan-500/20 shadow-[0_0_80px_rgba(34,211,238,0.15)] flex flex-col md:flex-row">
        
        {/* LEFT PANEL: DIAGNOSTIC CAMERA FEED */}
        <div className="w-full md:w-1/2 border-r border-white/5 bg-black/50 flex flex-col relative">
          {/* Flash Effect Layer */}
          <div className={`absolute inset-0 bg-white z-20 pointer-events-none transition-opacity duration-150 ${isCapturing ? 'opacity-80' : 'opacity-0'}`}></div>

          <div className="p-4 border-b border-white/5 flex items-center justify-between bg-slate-900/40">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-pulse"></div>
              <h3 className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Diagnostic Visual Uplink</h3>
            </div>
          </div>

          <div className="flex-1 relative overflow-hidden flex items-center justify-center bg-[#050914]">
            {/* Success Confirmation Toast */}
            {showConfirmation && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 bg-emerald-500/95 backdrop-blur-md px-6 py-4 rounded-2xl border border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.3)] animate-in zoom-in duration-300 flex flex-col items-center gap-2">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-white font-black text-[10px] uppercase tracking-widest">Capture Transmitted</span>
              </div>
            )}

            {!cameraActive ? (
              <div className="text-center px-8 stagger-in">
                <div className="w-20 h-20 rounded-3xl bg-cyan-500/5 flex items-center justify-center mx-auto mb-6 border border-cyan-500/20 shadow-inner">
                   <svg className="w-10 h-10 text-cyan-500/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                   </svg>
                </div>
                <h4 className="text-white font-bold text-sm uppercase mb-2">Observational Data Required</h4>
                <p className="text-xs text-slate-500 font-medium max-w-[240px] mb-8 leading-relaxed">
                  Provide the remote expert with visual evidence (rashes, swelling, breathing rhythm) for a more accurate consult.
                </p>
                <button 
                  onClick={startCamera}
                  className="px-10 py-4 bg-cyan-500 text-slate-900 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-cyan-400 transition-all shadow-[0_0_30px_rgba(34,211,238,0.3)] active:scale-95 animate-pulse"
                >
                  Activate Visual Uplink
                </button>
              </div>
            ) : (
              <>
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover brightness-[1.05] contrast-[1.1]" />
                
                {/* Viewfinder Overlays */}
                <div className="absolute inset-0 pointer-events-none border-[40px] border-black/10"></div>
                <div className="absolute top-10 left-10 w-12 h-12 border-t-2 border-l-2 border-cyan-400/60"></div>
                <div className="absolute top-10 right-10 w-12 h-12 border-t-2 border-r-2 border-cyan-400/60"></div>
                <div className="absolute bottom-10 left-10 w-12 h-12 border-b-2 border-l-2 border-cyan-400/60"></div>
                <div className="absolute bottom-10 right-10 w-12 h-12 border-b-2 border-r-2 border-cyan-400/60"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 border border-cyan-500/30 rounded-full"></div>
                
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                   <div className="px-3 py-1 bg-black/60 backdrop-blur-md rounded border border-white/10 text-[9px] font-black text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
                    Live Link: 360p Active
                  </div>
                </div>
                
                <div className="absolute bottom-8 left-0 right-0 flex flex-col items-center gap-4 px-8">
                  <p className="text-[9px] text-white/40 font-bold uppercase tracking-widest bg-black/40 px-3 py-1 rounded-full backdrop-blur-sm">Frame patient's concern in center</p>
                  <div className="flex w-full gap-4">
                    <button 
                      onClick={captureAndSendImage}
                      disabled={isProcessingCapture}
                      className={`flex-1 py-5 rounded-2xl text-[12px] font-black uppercase tracking-widest transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-3 border-4 ${
                        isProcessingCapture 
                        ? 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed opacity-80' 
                        : 'bg-white text-slate-900 border-cyan-500 hover:bg-cyan-50'
                      }`}
                    >
                      {isProcessingCapture ? (
                        <>
                          <div className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></div>
                          Transmitting Data...
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          </svg>
                          Capture & Send
                        </>
                      )}
                    </button>
                    <button 
                      onClick={stopCamera}
                      disabled={isProcessingCapture}
                      className="px-8 py-5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-[12px] font-black uppercase tracking-widest hover:bg-red-500/20 transition-all"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="p-4 bg-slate-900/60 border-t border-white/5 text-center">
            <span className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em]">Privacy Shield Active • Media Auto-Deletes After Session</span>
          </div>
        </div>

        {/* RIGHT PANEL: CHAT SYSTEM */}
        <div className="w-full md:w-1/2 flex flex-col bg-slate-900/40">
          <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/40 backdrop-blur-md">
            <div className="flex items-center gap-3">
               <div className="relative">
                 <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-xs shadow-inner">EX</div>
                 <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#050914] animate-pulse"></div>
               </div>
               <div>
                 <p className="text-[11px] font-black text-white uppercase tracking-[0.1em]">Expert Medical Liaison</p>
                 <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1">
                   <span className="w-1 h-1 bg-emerald-400 rounded-full animate-ping"></span>
                   Uplink Verified
                 </p>
               </div>
            </div>
            <button onClick={onClose} className="w-10 h-10 rounded-xl hover:bg-white/5 text-slate-500 hover:text-white transition-all flex items-center justify-center border border-white/5">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth bg-gradient-to-b from-transparent to-black/20">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'doctor' ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-[88%] p-4 rounded-3xl text-sm leading-relaxed shadow-xl border ${
                  m.role === 'doctor' 
                  ? 'bg-white/5 border-white/5 text-slate-200 rounded-tl-none' 
                  : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-50 rounded-tr-none'
                }`}>
                  {m.imageUrl && (
                    <div className="mb-4 overflow-hidden rounded-2xl border border-white/10 group relative bg-black/40">
                      <img src={m.imageUrl} alt="Shared observation" className="w-full h-auto object-cover max-h-60" />
                      <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 rounded text-[8px] font-black text-cyan-400 uppercase tracking-widest border border-white/10">VISUAL DATA PAYLOAD</div>
                    </div>
                  )}
                  <p className="font-medium">{m.text}</p>
                </div>
              </div>
            ))}
            {isTyping && <div className="p-4 bg-white/5 rounded-2xl w-12 flex gap-1 border border-white/5"><div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce"></div><div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.2s]"></div><div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.4s]"></div></div>}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="p-5 bg-black/40 border-t border-white/5 flex gap-3 backdrop-blur-md">
            {/* Secondary Discoverability Trigger: Camera Icon in Bar */}
            <button 
              type="button"
              onClick={cameraActive ? captureAndSendImage : startCamera}
              disabled={isProcessingCapture}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all border ${
                cameraActive 
                ? 'bg-white text-slate-900 border-cyan-500 animate-pulse' 
                : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
              }`}
              title={cameraActive ? "Quick Capture" : "Open Camera"}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
            
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type update to expert..."
              className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none transition-all placeholder:text-slate-600"
            />
            <button 
              type="submit"
              disabled={isTyping || !inputText.trim()}
              className="w-14 h-14 bg-cyan-500 rounded-2xl flex items-center justify-center text-slate-900 shadow-xl shadow-cyan-500/20 active:scale-90 disabled:opacity-30 transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
