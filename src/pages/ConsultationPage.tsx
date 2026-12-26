import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Mic, MicOff, PhoneOff, Video, FileText, ArrowRight, CheckCircle2 } from 'lucide-react';
import { CLINIC_IMAGES, CLINIC_INFO } from '../data/clinicData';
import type { Appointment, ConsultationNote, MedicalReport, PageRoute } from '../types';
import { formatDateDisplay } from '../utils/storage';

interface ConsultationPageProps {
  appointments: Appointment[];
  reports: MedicalReport[];
  consultations: ConsultationNote[];
  activeAppointment: Appointment | null;
  onSelectAppointment: (apt: Appointment | null) => void;
  onSaveConsultation: (note: ConsultationNote) => void;
  onNavigate: (route: PageRoute) => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ConsultationPage({
  appointments,
  reports,
  consultations,
  activeAppointment,
  onSelectAppointment,
  onSaveConsultation,
  onNavigate,
}: ConsultationPageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [inSession, setInSession] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [mediaError, setMediaError] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [patientName, setPatientName] = useState(activeAppointment?.patientName ?? '');
  const [symptoms, setSymptoms] = useState(activeAppointment?.notes ?? '');
  const [sharedReportIds, setSharedReportIds] = useState<string[]>(
    activeAppointment?.attachedReportIds ?? []
  );
  const [savedNotice, setSavedNotice] = useState('');

  const videoAppointments = appointments.filter(
    (a) => a.visitType === 'video' && a.status !== 'Cancelled'
  );

  useEffect(() => {
    if (activeAppointment) {
      setPatientName(activeAppointment.patientName);
      setSymptoms(activeAppointment.notes);
      setSharedReportIds(activeAppointment.attachedReportIds);
    }
  }, [activeAppointment]);

  useEffect(() => {
    if (!inSession) return;
    const id = window.setInterval(() => setElapsed((prev) => prev + 1), 1000);
    return () => window.clearInterval(id);
  }, [inSession]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopMedia = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOn(false);
  };

  const startCamera = async () => {
    setMediaError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMediaError('Camera preview is not supported in this browser. You can still share notes and connect via WhatsApp Video.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraOn(true);
      setMicOn(true);
    } catch {
      setMediaError('Camera or microphone access was denied. Enable permissions in your browser address bar, or continue with WhatsApp Video.');
      setCameraOn(false);
    }
  };

  const toggleCamera = () => {
    if (!cameraOn) {
      void startCamera();
      return;
    }
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach((track) => {
        track.enabled = false;
      });
    }
    stopMedia();
  };

  const toggleMic = () => {
    const next = !micOn;
    setMicOn(next);
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = next;
      });
    }
  };

  const handleStartSession = () => {
    setSavedNotice('');
    setElapsed(0);
    setInSession(true);
    if (!cameraOn) {
      void startCamera();
    }
  };

  const handleEndSession = () => {
    setInSession(false);
    const trimmedName = patientName.trim() || 'Guest Patient';
    const note: ConsultationNote = {
      id: `con_${Date.now()}`,
      appointmentRef: activeAppointment?.reference,
      patientName: trimmedName,
      createdAt: new Date().toISOString(),
      durationSeconds: elapsed,
      symptoms: symptoms.trim(),
      sharedReportIds,
    };
    onSaveConsultation(note);
    stopMedia();
    setSavedNotice('Consultation summary saved on this device.');
  };

  const toggleReportShare = (id: string) => {
    setSharedReportIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const whatsappVideoHref = `${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent(
    `Assalam-o-Alaikum Dr. Amna Zaigham, I am ready for my online video consultation.\nPatient: ${patientName.trim() || 'Patient'}${activeAppointment ? `\nBooking Ref: ${activeAppointment.reference}` : ''}${symptoms.trim() ? `\nNotes: ${symptoms.trim()}` : ''}${sharedReportIds.length > 0 ? `\nPrepared Reports: ${sharedReportIds.length}` : ''}`
  )}`;

  return (
    <div className="page-transition max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-16 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-sm text-neutral-500">Gynae Care · Online Care</p>
          <h1 className="mt-2 font-display font-semibold text-neutral-900 tracking-tight leading-[1.1] text-[clamp(2rem,3.6vw,3rem)] [text-wrap:balance]">
            Online video consultation room
          </h1>
          <p className="mt-3 text-base text-neutral-600 leading-relaxed">
            Test your camera and microphone, attach your uploaded medical reports, write down your questions, and connect directly with {CLINIC_INFO.doctorName}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/appointments')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-neutral-800 border border-neutral-300 hover:border-neutral-400 bg-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer w-fit"
        >
          Schedule Video Slot
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Main Split: Video Stage + Patient Prep Panel */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Video Preview Stage */}
        <div className="lg:col-span-7 space-y-5">
          <div className="relative bg-neutral-950 rounded-xl overflow-hidden aspect-[16/10] border border-neutral-200 flex items-center justify-center">
            {cameraOn ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />
            ) : (
              <div className="relative w-full h-full flex flex-col items-center justify-center text-center p-6">
                <img
                  src={CLINIC_IMAGES.consult}
                  alt="Dr. Amna Zaigham consultation suite"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-25"
                />
                <div className="relative z-10 max-w-sm space-y-3 text-white">
                  <Video className="w-10 h-10 mx-auto text-rose-200" aria-hidden="true" />
                  <p className="font-display text-xl font-semibold">
                    {inSession ? 'Camera is turned off' : 'Camera & microphone ready check'}
                  </p>
                  <p className="text-sm text-neutral-300 leading-relaxed">
                    Enable your camera to check lighting and framing before connecting with {CLINIC_INFO.doctorName}.
                  </p>
                </div>
              </div>
            )}

            {/* Top real session indicator only when live session running */}
            {inSession && (
              <div className="absolute top-4 left-4 bg-neutral-900/80 backdrop-blur-xs text-white text-xs font-medium px-3 py-1.5 rounded-md tabular-nums flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
                <span>Session active · {formatTimer(elapsed)}</span>
              </div>
            )}

            {/* Control Bar */}
            <div className="absolute bottom-4 inset-x-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={toggleCamera}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs font-medium bg-neutral-900/85 hover:bg-neutral-800 text-white backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                {cameraOn ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                {cameraOn ? 'Turn Camera Off' : 'Test Camera'}
              </button>

              <button
                type="button"
                onClick={toggleMic}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs font-medium bg-neutral-900/85 hover:bg-neutral-800 text-white backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4 text-rose-300" />}
                {micOn ? 'Mute Mic' : 'Unmute Mic'}
              </button>

              {!inSession ? (
                <button
                  type="button"
                  onClick={handleStartSession}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-medium bg-rose-900 hover:bg-rose-800 text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Video className="w-4 h-4" />
                  Start Preparation Session
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleEndSession}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-medium bg-rose-700 hover:bg-rose-600 text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <PhoneOff className="w-4 h-4" />
                  End &amp; Save Summary
                </button>
              )}
            </div>
          </div>

          {mediaError && (
            <p role="alert" className="text-sm text-rose-900 bg-rose-50 border border-rose-200 rounded-md px-4 py-3">
              {mediaError}
            </p>
          )}

          {savedNotice && (
            <div className="flex items-center gap-2 text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-md px-4 py-3">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{savedNotice}</span>
            </div>
          )}

          {/* Direct WhatsApp Video Connect Bar */}
          <div className="bg-white border border-neutral-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-neutral-900">Ready to speak with Dr. Amna Zaigham?</p>
              <p className="text-xs text-neutral-600 mt-0.5 tabular-nums">
                Connect directly via WhatsApp Video call on {CLINIC_INFO.phoneDisplay} with your prepared notes.
              </p>
            </div>
            <a
              href={whatsappVideoHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Connect on WhatsApp
            </a>
          </div>
        </div>

        {/* Right Side: Intake Notes + Reports Drawer */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
            <div>
              <p className="text-xs text-neutral-500">Consultation Brief</p>
              <h2 className="mt-0.5 font-display text-xl font-semibold text-neutral-900">
                Patient notes &amp; reports
              </h2>
            </div>

            {activeAppointment && (
              <div className="text-xs text-neutral-600 pb-3 border-b border-neutral-100 flex items-center justify-between gap-2">
                <span className="tabular-nums">
                  Linked: <strong className="text-neutral-900">{activeAppointment.reference}</strong> · {activeAppointment.timeSlot}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectAppointment(null)}
                  className="text-rose-900 hover:underline cursor-pointer"
                >
                  Unlink
                </button>
              </div>
            )}

            <div>
              <label htmlFor="consult-patient-name" className="block text-xs font-medium text-neutral-700 mb-1.5">
                Patient Name
              </label>
              <input
                id="consult-patient-name"
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Enter your name"
                className="w-full h-10 px-3 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
              />
            </div>

            <div>
              <label htmlFor="consult-symptoms" className="block text-xs font-medium text-neutral-700 mb-1.5">
                Symptoms, Week of Pregnancy, or Questions
              </label>
              <textarea
                id="consult-symptoms"
                rows={4}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Note your current symptoms, medicines, or questions so you don't forget during the call."
                className="w-full px-3 py-2 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900 resize-y"
              />
            </div>

            <div className="pt-2">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-medium text-neutral-700">Reports ready to share</span>
                <button
                  type="button"
                  onClick={() => onNavigate('/reports')}
                  className="text-xs font-medium text-rose-900 hover:underline cursor-pointer"
                >
                  Upload reports
                </button>
              </div>
              {reports.length === 0 ? (
                <p className="text-xs text-neutral-500">
                  No medical reports uploaded yet. Upload scans or blood test PDFs on the Reports page.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {reports.map((rep) => {
                    const checked = sharedReportIds.includes(rep.id);
                    return (
                      <label
                        key={rep.id}
                        className={`flex items-center gap-2.5 p-2.5 rounded-md border text-xs cursor-pointer ${
                          checked ? 'border-rose-900 bg-rose-50/40' : 'border-neutral-200 hover:border-neutral-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleReportShare(rep.id)}
                          className="accent-rose-900 w-3.5 h-3.5"
                        />
                        <FileText className="w-3.5 h-3.5 text-neutral-500 shrink-0" aria-hidden="true" />
                        <span className="truncate font-medium text-neutral-800">{rep.title}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Video Bookings */}
          {videoAppointments.length > 0 && (
            <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-3">
              <h3 className="text-sm font-semibold text-neutral-900 font-sans">Your video appointments</h3>
              <ul className="divide-y divide-neutral-100">
                {videoAppointments.map((apt) => (
                  <li key={apt.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-neutral-900 truncate">{apt.patientName}</p>
                      <p className="text-xs text-neutral-500 tabular-nums">
                        {formatDateDisplay(apt.date)} · {apt.timeSlot}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectAppointment(apt)}
                      className="text-xs font-medium text-rose-900 hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Load
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Saved Consultation History */}
      {consultations.length > 0 && (
        <section className="mt-14 pt-10 border-t border-neutral-200">
          <h2 className="font-display text-2xl font-semibold text-neutral-900 mb-6">
            Recent consultation summaries
          </h2>
          <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
            {consultations.map((item) => (
              <div key={item.id} className="py-5 space-y-1">
                <p className="text-xs text-neutral-500 tabular-nums">
                  {new Date(item.createdAt).toLocaleString('en-PK')} · Duration {formatTimer(item.durationSeconds)}
                  {item.appointmentRef && ` · Ref ${item.appointmentRef}`}
                </p>
                <p className="text-base font-medium text-neutral-900">{item.patientName}</p>
                {item.symptoms && (
                  <p className="text-sm text-neutral-600 max-w-2xl">{item.symptoms}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
