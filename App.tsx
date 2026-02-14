import React, { useState, useEffect, useMemo } from 'react';
import { Responses, MarkedForReview, Subject, Question, ExamMetadata, QuestionResponse } from './types';
import { getExamData, startExamSession, saveResponses, submitExam } from './api';

// --- Sub-components ---

const LoadingScreen: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600 font-bold">Loading exam...</p>
      </div>
    </div>
  );
};

const ErrorScreen: React.FC<{ error: string }> = ({ error }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 text-center">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h1 className="text-2xl font-black text-gray-900 mb-4">Error Loading Exam</h1>
        <p className="text-gray-600 mb-6">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold"
        >
          Retry
        </button>
      </div>
    </div>
  );
};

const EntryScreen: React.FC<{ 
  examMetadata: ExamMetadata | null;
  onStart: (name: string, roll: string) => Promise<void>;
}> = ({ examMetadata, onStart }) => {
  const [name, setName] = useState('');
  const [roll, setRoll] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({ name: '', roll: '' });
  const [isStarting, setIsStarting] = useState(false);

  const handleStart = async () => {
    let hasError = false;
    const newErrors = { name: '', roll: '' };

    if (!name.trim()) {
      newErrors.name = 'Full Name is required';
      hasError = true;
    }
    if (!roll.trim()) {
      newErrors.roll = 'Roll Number is required';
      hasError = true;
    }

    setErrors(newErrors);

    if (!hasError && agreed) {
      setIsStarting(true);
      try {
        await onStart(name, roll);
      } catch (err) {
        setIsStarting(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-[#0066cc] py-10 px-6 text-white text-center">
          <h1 className="text-4xl font-black tracking-tighter">EXAM BUDDY</h1>
          <p className="text-blue-100 opacity-80 mt-2 font-bold uppercase tracking-[0.3em] text-[10px]">Secure Examination Portal</p>
        </div>

        <div className="p-10 space-y-8">
          {examMetadata && (
            <div className="bg-blue-50/50 border-2 border-blue-100 rounded-2xl p-6">
              <h3 className="text-blue-800 font-black text-xs uppercase tracking-widest mb-4">Exam Details</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <p><span className="font-black">Name:</span> {examMetadata.examName}</p>
                <p><span className="font-black">Duration:</span> {examMetadata.duration} minutes</p>
                <p><span className="font-black">Total Questions:</span> {examMetadata.totalQuestions}</p>
                <p><span className="font-black">Marking:</span> {examMetadata.markingScheme}</p>
              </div>
            </div>
          )}

          <div className="space-y-6">
            <div className="group">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 group-focus-within:text-blue-600 transition">Student Full Name</label>
              <input 
                type="text" 
                className={`w-full p-4 bg-gray-50 border-2 rounded-2xl focus:ring-0 focus:border-blue-500 outline-none transition font-bold text-gray-800 ${errors.name ? 'border-red-200 bg-red-50' : 'border-gray-50'}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isStarting}
              />
              {errors.name && <p className="text-red-500 text-[10px] mt-2 font-black uppercase tracking-wider">{errors.name}</p>}
            </div>
            
            <div className="group">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 group-focus-within:text-blue-600 transition">Roll Number</label>
              <input 
                type="text" 
                className={`w-full p-4 bg-gray-50 border-2 rounded-2xl focus:ring-0 focus:border-blue-500 outline-none transition font-bold text-gray-800 ${errors.roll ? 'border-red-200 bg-red-50' : 'border-gray-50'}`}
                placeholder="Enter unique roll number"
                value={roll}
                onChange={(e) => setRoll(e.target.value)}
                disabled={isStarting}
              />
              {errors.roll && <p className="text-red-500 text-[10px] mt-2 font-black uppercase tracking-wider">{errors.roll}</p>}
            </div>
          </div>

          <div className="bg-amber-50/50 border-2 border-amber-100 rounded-2xl p-6">
            <h3 className="text-amber-800 font-black text-xs uppercase tracking-widest mb-4 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
              Important Instructions
            </h3>
            <ul className="text-amber-900/70 text-xs space-y-3 font-bold leading-relaxed">
              <li className="flex gap-3"><span className="text-amber-400">•</span> <span>Keep your session active. Do not refresh or navigate away.</span></li>
              <li className="flex gap-3"><span className="text-amber-400">•</span> <span className="text-amber-900">The assessment will <span className="underline decoration-amber-300 decoration-2">automatically submit</span> once the timer ends.</span></li>
              <li className="flex gap-3"><span className="text-amber-400">•</span> <span>Responses are auto-saved every 30 seconds.</span></li>
            </ul>
          </div>

          <div className="space-y-6">
            <div className="flex items-start gap-4 cursor-pointer group" onClick={() => !isStarting && setAgreed(!agreed)}>
              <div className={`mt-0.5 w-6 h-6 shrink-0 rounded-lg border-2 flex items-center justify-center transition-all ${agreed ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-100' : 'bg-gray-100 border-gray-200 group-hover:border-blue-300'}`}>
                {agreed && <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>}
              </div>
              <p className="text-[11px] text-gray-500 font-bold select-none group-hover:text-gray-700 transition leading-tight">I confirm that I have read the instructions and I am ready to begin the assessment.</p>
            </div>
            <button 
              onClick={handleStart}
              disabled={!agreed || isStarting}
              className={`w-full py-5 rounded-2xl text-xs font-black uppercase tracking-[0.3em] shadow-xl transition-all duration-300 transform active:scale-95 ${agreed && !isStarting ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-blue-100' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}
            >
              {isStarting ? 'Starting...' : 'Start Exam'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SubmissionScreen: React.FC<{ 
  studentName: string, 
  rollNumber: string,
}> = ({ studentName, rollNumber }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-white p-16 rounded-[40px] shadow-2xl max-w-xl w-full border border-gray-100">
        <div className="w-24 h-24 bg-green-50 text-green-600 rounded-3xl flex items-center justify-center mx-auto mb-10 shadow-inner rotate-3">
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>
        </div>
        <h1 className="text-3xl font-black text-gray-900 mb-4 tracking-tighter uppercase">Exam Submitted</h1>
        <p className="text-gray-400 font-bold text-sm uppercase tracking-widest mb-12 leading-relaxed">
          Your responses have been successfully recorded.<br/>
          <span className="text-blue-600">You may now close this window.</span>
        </p>
        
        <div className="bg-gray-50/50 rounded-[32px] p-8 text-left space-y-4 border border-gray-100 shadow-inner">
          <div className="flex justify-between items-center border-b border-gray-200/50 pb-4">
            <span className="font-black text-gray-400 uppercase tracking-widest text-[9px]">Candidate</span>
            <span className="text-gray-900 font-black text-sm">{studentName}</span>
          </div>
          <div className="flex justify-between items-center border-b border-gray-200/50 pb-4">
            <span className="font-black text-gray-400 uppercase tracking-widest text-[9px]">Roll Number</span>
            <span className="text-gray-900 font-black text-sm">{rollNumber}</span>
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="font-black text-gray-400 uppercase tracking-widest text-[9px]">Status</span>
            <span className="text-green-600 font-black text-[10px] uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full">Submitted</span>
          </div>
        </div>
      </div>
      <p className="mt-12 text-gray-400 text-[10px] font-black tracking-[0.4em] uppercase">© 2026 EXAM BUDDY</p>
    </div>
  );
};

const ConfirmModal: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  onConfirm: () => void;
  stats: { answered: number; total: number } 
}> = ({ isOpen, onClose, onConfirm, stats }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-gray-900/80 flex items-center justify-center z-50 backdrop-blur-md px-4">
      <div className="bg-white rounded-[40px] p-12 max-w-md w-full shadow-2xl border border-gray-100">
        <h2 className="text-2xl font-black text-gray-900 mb-4 tracking-tighter uppercase">Final Submission</h2>
        <p className="text-gray-500 font-bold text-sm mb-10 leading-relaxed">You've answered <span className="text-blue-600 font-black">{stats.answered}</span> out of {stats.total} questions. Submit your exam?</p>
        <div className="flex gap-4">
          <button onClick={onClose} className="flex-1 px-4 py-5 bg-gray-100 hover:bg-gray-200 text-gray-600 font-black rounded-2xl transition uppercase tracking-widest text-[10px]">Back</button>
          <button onClick={onConfirm} className="flex-1 px-4 py-5 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl shadow-xl shadow-red-100 transition active:scale-95 uppercase tracking-widest text-[10px]">Submit Now</button>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  // URL Parameters
  const [examId, setExamId] = useState<string>('');
  const [sheetId, setSheetId] = useState<string>('');
  
  // API Data
  const [examMetadata, setExamMetadata] = useState<ExamMetadata | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  
  // Session
  const [sessionId, setSessionId] = useState<string>('');
  const [serverStartTime, setServerStartTime] = useState<Date | null>(null);
  
  // Exam state
  const [examStarted, setExamStarted] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [responses, setResponses] = useState<Responses>({});
  const [markedForReview, setMarkedForReview] = useState<MarkedForReview>({});
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [currentSection, setCurrentSection] = useState<string>('');
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  
  // Time tracking
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());

  // Available subjects based on exam metadata
  const subjects = useMemo<Subject[]>(() => {
    if (!examMetadata) return [];
    const subs: Subject[] = [];
    if (examMetadata.physicsCount > 0) subs.push('Physics');
    if (examMetadata.chemistryCount > 0) subs.push('Chemistry');
    if (examMetadata.biologyCount > 0) subs.push('Biology');
    if (examMetadata.mathCount > 0) subs.push('Math');
    return subs;
  }, [examMetadata]);

  const currentQuestion = questions[currentIdx];

  const filteredQuestions = useMemo(() => {
    return questions.filter(q => q.subject === currentSection);
  }, [currentSection, questions]);

  // Load exam data on mount
  useEffect(() => {
    const loadExamData = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const examIdParam = urlParams.get('examId');
        const sheetIdParam = urlParams.get('sheetId');
        
        if (!examIdParam || !sheetIdParam) {
          setError('Invalid exam link. Missing examId or sheetId.');
          setLoading(false);
          return;
        }
        
        setExamId(examIdParam);
        setSheetId(sheetIdParam);
        
        const data = await getExamData(sheetIdParam);
        
        if (!data.success) {
          setError(data.error || 'Failed to load exam data.');
          setLoading(false);
          return;
        }
        
        setExamMetadata(data.examMetadata);
        setQuestions(data.questions);
        
        // Set initial section
        if (data.examMetadata.physicsCount > 0) {
          setCurrentSection('Physics');
        } else if (data.examMetadata.chemistryCount > 0) {
          setCurrentSection('Chemistry');
        } else if (data.examMetadata.biologyCount > 0) {
          setCurrentSection('Biology');
        } else if (data.examMetadata.mathCount > 0) {
          setCurrentSection('Math');
        }
        
        // Initialize responses
        const initialResponses: Responses = {};
        data.questions.forEach(q => {
          initialResponses[q.qid] = {
            selected: null,
            status: 'not_visited',
            timeSpent: 0
          };
        });
        setResponses(initialResponses);
        
        setLoading(false);
      } catch (err) {
        console.error('Error loading exam:', err);
        setError('Failed to connect to server. Please check your internet connection.');
        setLoading(false);
      }
    };
    
    loadExamData();
  }, []);

  // Timer
  useEffect(() => {
    if (examStarted && !examSubmitted && serverStartTime && timeRemaining > 0) {
      const timer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - serverStartTime.getTime()) / 1000);
        const remaining = Math.max(0, (examMetadata!.duration * 60) - elapsed);
        setTimeRemaining(remaining);
        
        if (remaining === 0) {
          handleAutoSubmit();
        }
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [examStarted, examSubmitted, serverStartTime, timeRemaining]);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!examStarted || examSubmitted || !sessionId) return;
    
    const interval = setInterval(async () => {
      try {
        await saveResponses(sheetId, sessionId, responses);
        console.log('Auto-saved responses');
      } catch (err) {
        console.error('Auto-save failed:', err);
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, [examStarted, examSubmitted, sessionId, responses, sheetId]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const updateQuestionTime = (qid: string) => {
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);
    setResponses(prev => ({
      ...prev,
      [qid]: {
        ...prev[qid],
        timeSpent: (prev[qid]?.timeSpent || 0) + timeSpent,
        lastInteractedAt: new Date().toISOString()
      }
    }));
  };

  const navigateTo = (idx: number) => {
    if (idx >= 0 && idx < questions.length) {
      // Update time for current question
      if (currentQuestion) {
        updateQuestionTime(currentQuestion.qid);
      }
      
      setCurrentIdx(idx);
      const newQid = questions[idx].qid;
      
      // Mark as visited if first time
      if (!visited.has(newQid)) {
        setVisited(prev => new Set(prev).add(newQid));
        setResponses(prev => ({
          ...prev,
          [newQid]: {
            ...prev[newQid],
            status: prev[newQid].selected ? 'answered' : 'visited',
            firstVisitedAt: new Date().toISOString(),
            lastInteractedAt: new Date().toISOString()
          }
        }));
      }
      
      setQuestionStartTime(Date.now());
      
      if (questions[idx].subject !== currentSection) {
        setCurrentSection(questions[idx].subject);
      }
    }
  };

  const handleSectionSwitch = (section: string) => {
    setCurrentSection(section);
    const firstQIndex = questions.findIndex(q => q.subject === section);
    if (firstQIndex !== -1) navigateTo(firstQIndex);
  };

  const handleOptionSelect = (qid: string, option: 'A' | 'B' | 'C' | 'D') => {
    setResponses(prev => ({
      ...prev,
      [qid]: {
        ...prev[qid],
        selected: option,
        status: 'answered',
        lastInteractedAt: new Date().toISOString()
      }
    }));
    setMarkedForReview(prev => ({ ...prev, [qid]: false }));
  };

  const handleClear = () => {
    if (!currentQuestion) return;
    setResponses(prev => ({
      ...prev,
      [currentQuestion.qid]: {
        ...prev[currentQuestion.qid],
        selected: null,
        status: 'visited'
      }
    }));
    setMarkedForReview(prev => ({ ...prev, [currentQuestion.qid]: false }));
  };

  const handleToggleMark = () => {
    if (!currentQuestion) return;
    const newMarkedState = !markedForReview[currentQuestion.qid];
    setMarkedForReview(prev => ({ ...prev, [currentQuestion.qid]: newMarkedState }));
    setResponses(prev => ({
      ...prev,
      [currentQuestion.qid]: {
        ...prev[currentQuestion.qid],
        status: newMarkedState ? 'marked_review' : (prev[currentQuestion.qid].selected ? 'answered' : 'visited')
      }
    }));
  };

  const handleAutoSubmit = async () => {
    if (currentQuestion) {
      updateQuestionTime(currentQuestion.qid);
    }
    
    try {
      await submitExam(sheetId, sessionId, responses);
      setExamSubmitted(true);
    } catch (err) {
      console.error('Auto-submit failed:', err);
      setExamSubmitted(true);
    }
  };

  const handleManualSubmit = async () => {
    if (currentQuestion) {
      updateQuestionTime(currentQuestion.qid);
    }
    
    try {
      await submitExam(sheetId, sessionId, responses);
      setExamSubmitted(true);
    } catch (err) {
      console.error('Submit failed:', err);
      alert('Failed to submit exam. Please try again.');
    }
  };

  const stats = useMemo(() => {
    const counts = { answered: 0, notAnswered: 0, marked: 0, notVisited: 0 };
    // Fix: Explicitly cast Object.values(responses) to QuestionResponse[] to avoid 'unknown' type errors on status property
    (Object.values(responses) as QuestionResponse[]).forEach(r => {
      if (r.status === 'marked_review') counts.marked++;
      else if (r.status === 'answered') counts.answered++;
      else if (r.status === 'visited') counts.notAnswered++;
      else counts.notVisited++;
    });
    return counts;
  }, [responses]);

  const getStatusColor = (qid: string) => {
    const resp = responses[qid];
    if (!resp) return 'bg-white border-gray-200 text-gray-300';
    
    if (resp.status === 'marked_review') return 'bg-purple-600 border-purple-600 text-white';
    if (resp.status === 'answered') return 'bg-green-50 border-green-500 text-white';
    if (resp.status === 'visited') return 'bg-red-500 border-red-500 text-white';
    return 'bg-white border-gray-200 text-gray-300';
  };

  const handleStartExam = async (name: string, roll: string) => {
    try {
      setStudentName(name);
      setRollNumber(roll);
      
      const sessionData = await startExamSession(sheetId, examId, name, roll);
      
      if (!sessionData.success) {
        throw new Error('Failed to start exam session');
      }
      
      setSessionId(sessionData.sessionId);
      setServerStartTime(new Date(sessionData.startTime));
      setTimeRemaining(sessionData.timeRemaining);
      
      // Mark first question as visited
      const firstQid = questions[0]?.qid;
      if (firstQid) {
        setVisited(new Set([firstQid]));
        setQuestionStartTime(Date.now());
        setResponses(prev => ({
          ...prev,
          [firstQid]: {
            ...prev[firstQid],
            status: 'visited',
            firstVisitedAt: new Date().toISOString(),
            lastInteractedAt: new Date().toISOString()
          }
        }));
      }
      
      setExamStarted(true);
    } catch (err) {
      console.error('Error starting exam:', err);
      throw err;
    }
  };

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorScreen error={error} />;
  if (examSubmitted) return <SubmissionScreen studentName={studentName} rollNumber={rollNumber} />;
  if (!examStarted) return <EntryScreen examMetadata={examMetadata} onStart={handleStartExam} />;
  if (!currentQuestion) return <LoadingScreen />;

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden text-gray-900">
      <header className="bg-white border-b border-gray-100 h-20 shrink-0 flex items-center justify-between px-10 z-40">
        <div className="flex items-center gap-10">
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-blue-600 leading-none tracking-tighter">EXAM BUDDY</h1>
            <p className="text-[8px] font-black text-gray-300 uppercase tracking-[0.4em] mt-1.5">Secure Session Active</p>
          </div>
          <div className="w-px h-10 bg-gray-100 hidden md:block"></div>
          <div className="hidden md:block">
            <div className="flex gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
              <span className="flex items-center gap-3"><div className="w-2 h-2 bg-green-500 rounded-full shadow-lg"></div>{studentName}</span>
              <span className="opacity-20">|</span>
              <span>{rollNumber}</span>
            </div>
          </div>
        </div>
        <div className={`rounded-[20px] px-10 py-3 text-white flex flex-col items-center shadow-xl ${timeRemaining < 600 ? 'bg-red-600 animate-pulse' : 'bg-gray-900'}`}>
          <span className="text-[8px] font-black uppercase tracking-[0.3em] opacity-50">Remaining</span>
          <span className="text-2xl font-mono font-black tabular-nums leading-none mt-1">{formatTime(timeRemaining)}</span>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        <section className="flex-[0.7] flex flex-col bg-white overflow-hidden relative border-r border-gray-100">
          <div className="px-12 py-6 border-b border-gray-50 flex items-center justify-between bg-white z-30">
            <div className="flex items-center gap-8">
              <span className="bg-gray-900 text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">Question {currentQuestion.displayNumber}</span>
              <div className="flex gap-2">
                {subjects.map(sub => (
                  <button key={sub} onClick={() => handleSectionSwitch(sub)} className={`px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border-2 ${currentQuestion.subject === sub ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-transparent text-gray-200'}`}>
                    {sub}
                  </button>
                ))}
              </div>
            </div>
            <div className="text-[9px] font-black uppercase tracking-[0.2em] flex flex-col items-end">
              <span className="text-green-600">+4.0 Correct</span>
              <span className="text-red-400">-1.0 Negative</span>
            </div>
          </div>

          <div className="flex-1 overflow-hidden flex flex-col p-12 space-y-8">
            <div className="flex-1 flex items-center justify-center bg-gray-50/50 rounded-[40px] border-2 border-gray-50 p-6 overflow-hidden">
              <img src={currentQuestion.questionImageUrl} alt="Question" className="max-h-full max-w-full object-contain rounded-2xl" />
            </div>
            
            <div className="grid grid-cols-2 gap-4 shrink-0">
              {['A', 'B', 'C', 'D'].map(optionId => {
                const optionKey = `option${optionId}` as keyof Question;
                const optionTypeKey = `option${optionId}Type` as keyof Question;
                const optionValue = currentQuestion[optionKey] as string;
                const optionType = currentQuestion[optionTypeKey] as string;
                
                return (
                  <button
                    key={optionId}
                    onClick={() => handleOptionSelect(currentQuestion.qid, optionId as 'A' | 'B' | 'C' | 'D')}
                    className={`group flex items-center gap-6 p-5 rounded-[24px] border-2 transition-all duration-300 ${responses[currentQuestion.qid]?.selected === optionId ? 'border-blue-600 bg-blue-50/20 shadow-lg' : 'border-gray-50 hover:border-blue-100 bg-white shadow-sm'}`}
                  >
                    <div className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center font-black text-lg border-2 transition-all ${responses[currentQuestion.qid]?.selected === optionId ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-100 text-gray-300'}`}>{optionId}</div>
                    {optionType === 'image' ? (
                      <img src={optionValue} alt={`Option ${optionId}`} className="max-h-16 object-contain" />
                    ) : (
                      <span className={`flex-1 font-bold text-base leading-tight ${responses[currentQuestion.qid]?.selected === optionId ? 'text-blue-900' : 'text-gray-500 group-hover:text-gray-900'}`}>{optionValue}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="px-12 py-6 border-t border-gray-50 bg-white flex items-center justify-between shrink-0">
             <div className="flex gap-4">
               <button onClick={handleClear} className="px-6 py-3 bg-white border-2 border-gray-100 text-gray-400 font-black text-[9px] uppercase tracking-widest rounded-xl hover:text-gray-900 shadow-sm">Clear Selection</button>
               <button onClick={handleToggleMark} className={`px-6 py-3 font-black text-[9px] uppercase tracking-widest rounded-xl border-2 transition-all ${markedForReview[currentQuestion.qid] ? 'bg-purple-600 border-purple-600 text-white' : 'bg-white border-gray-100 text-purple-600'}`}>
                 {markedForReview[currentQuestion.qid] ? 'Marked Review ✓' : 'Mark Review'}
               </button>
             </div>
             <div className="flex gap-4">
               <button onClick={() => navigateTo(currentIdx - 1)} disabled={currentIdx === 0} className="px-6 py-3 bg-white border-2 border-gray-100 text-gray-400 font-black text-[9px] uppercase tracking-widest rounded-xl disabled:opacity-20 shadow-sm">Prev</button>
               <button onClick={() => navigateTo(currentIdx + 1)} className={`px-10 py-3 font-black text-[9px] uppercase tracking-widest rounded-xl transition-all shadow-xl ${currentIdx === questions.length - 1 ? 'bg-amber-600 text-white' : 'bg-blue-600 text-white'}`}>
                 {currentIdx === questions.length - 1 ? 'Final Review' : 'Save & Next →'}
               </button>
             </div>
          </div>
        </section>

        <section className="flex-[0.3] bg-gray-50/40 flex flex-col overflow-hidden">
          <div className="flex border-b border-gray-100 bg-white">
            {subjects.map(section => (
              <button key={section} onClick={() => handleSectionSwitch(section)} className={`flex-1 py-4 text-[9px] font-black uppercase tracking-[0.2em] border-b-4 transition-all ${currentSection === section ? 'text-blue-600 border-blue-600 bg-blue-50/50' : 'text-gray-300 border-transparent hover:text-gray-600'}`}>{section}</button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Ans', value: stats.answered, color: 'text-green-500' },
                { label: 'Pend', value: stats.notAnswered, color: 'text-red-500' },
                { label: 'Rev', value: stats.marked, color: 'text-purple-600' },
                { label: 'Unv', value: stats.notVisited, color: 'text-gray-300' }
              ].map(stat => (
                <div key={stat.label} className="bg-white p-2 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center text-center">
                  <span className="text-[7px] font-black text-gray-400 uppercase mb-1">{stat.label}</span>
                  <span className={`text-sm font-black ${stat.color}`}>{stat.value}</span>
                </div>
              ))}
            </div>

            <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm">
              <h3 className="text-[9px] font-black text-gray-300 uppercase tracking-[0.4em] mb-6 text-center">Navigation Index</h3>
              <div className="grid grid-cols-5 gap-3">
                {filteredQuestions.map((q) => (
                  <button key={q.qid} onClick={() => navigateTo(questions.findIndex(item => item.qid === q.qid))} className={`h-9 rounded-xl font-black text-[10px] border-2 transition-all ${getStatusColor(q.qid)} ${currentQuestion.qid === q.qid ? 'ring-4 ring-blue-500/10 scale-105 border-blue-600' : ''}`}>{q.displayNumber}</button>
                ))}
              </div>
            </div>

            <div className="bg-gray-900 p-8 rounded-[32px] text-white/90 space-y-6">
              <h4 className="text-[8px] font-black uppercase tracking-[0.4em] opacity-30 text-center">Legend</h4>
              <div className="grid grid-cols-1 gap-4 text-[8px] font-black uppercase tracking-widest">
                <div className="flex items-center gap-3"><div className="w-2.5 h-2.5 bg-green-500 rounded-full"></div> Solved Items</div>
                <div className="flex items-center gap-3"><div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div> Skipped / Missed</div>
                <div className="flex items-center gap-3"><div className="w-2.5 h-2.5 bg-purple-600 rounded-full"></div> Flagged Review</div>
                <div className="flex items-center gap-3"><div className="w-2.5 h-2.5 bg-white/10 rounded-full"></div> Unvisited Items</div>
              </div>
            </div>
          </div>

          <div className="p-8 bg-white border-t border-gray-100 shrink-0">
            <button onClick={() => setShowSubmitModal(true)} className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-[20px] shadow-xl uppercase tracking-[0.3em] text-[10px] transition-all transform active:scale-95">Complete Assessment</button>
          </div>
        </section>
      </main>

      <ConfirmModal isOpen={showSubmitModal} onClose={() => setShowSubmitModal(false)} onConfirm={handleManualSubmit} stats={{ answered: stats.answered, total: questions.length }} />
    </div>
  );
}