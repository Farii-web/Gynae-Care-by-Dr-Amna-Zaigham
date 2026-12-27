import { useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  Activity,
  ArrowRight,
  Camera,
  Check,
  ClipboardList,
  Download,
  Droplets,
  Eye,
  FileText,
  FolderOpen,
  Lock,
  MessageCircle,
  Plus,
  ScanLine,
  Search,
  Trash2,
  UploadCloud,
  Video,
  X,
} from 'lucide-react';
import { ClinicImage } from '../components/ClinicImage';
import { CLINIC_IMAGES, CLINIC_INFO } from '../data/clinicData';
import type { MedicalReport, PageRoute, ReportCategory } from '../types';
import { formatBytes, formatDateDisplay } from '../utils/storage';

interface ReportsPageProps {
  reports: MedicalReport[];
  onAddReport: (report: MedicalReport) => { ok: boolean; error?: string };
  onDeleteReport: (id: string) => void;
  onNavigate: (route: PageRoute) => void;
}

const CATEGORIES: ReportCategory[] = [
  'Ultrasound Scan',
  'Blood Test',
  'Hormone Panel',
  'Prescription',
  'Discharge Summary',
  'Other',
];

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB client safety cap
const ACCEPTED_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];

export function ReportsPage({ reports, onAddReport, onDeleteReport, onNavigate }: ReportsPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{
    fileName: string;
    fileType: string;
    fileSize: number;
    dataUrl: string;
  } | null>(null);
  const [title, setTitle] = useState('');
  const [patientName, setPatientName] = useState('');
  const [category, setCategory] = useState<ReportCategory>('Ultrasound Scan');
  const [reportDate, setReportDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [filterCategory, setFilterCategory] = useState<'All' | ReportCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewReport, setPreviewReport] = useState<MedicalReport | null>(null);

  const processFile = (file: File) => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setErrorMsg('Please upload a PDF document or an image (JPG, PNG, or WEBP).');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMsg('File exceeds 5 MB limit. Please upload a smaller image or compressed PDF.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        setErrorMsg('Could not read the selected file.');
        return;
      }
      setSelectedFile({
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        dataUrl: result,
      });
      if (!title) {
        setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
      }
    };
    reader.onerror = () => setErrorMsg('Failed to load file. Please try again.');
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleUploadSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!selectedFile) {
      setErrorMsg('Please choose a medical report file to upload.');
      return;
    }
    if (title.trim().length < 2) {
      setErrorMsg('Please enter a short report title.');
      return;
    }

    const newReport: MedicalReport = {
      id: `rep_${Date.now()}`,
      title: title.trim(),
      patientName: patientName.trim() || 'Patient',
      category,
      reportDate,
      fileName: selectedFile.fileName,
      fileType: selectedFile.fileType,
      fileSize: selectedFile.fileSize,
      dataUrl: selectedFile.dataUrl,
      notes: notes.trim(),
      uploadedAt: new Date().toISOString(),
    };

    const result = onAddReport(newReport);
    if (!result.ok) {
      setErrorMsg(result.error ?? 'Could not save report.');
      return;
    }

    setSelectedFile(null);
    setTitle('');
    setNotes('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setSuccessMsg('Report saved to your private vault on this device.');
  };

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((rep) => {
      if (filterCategory !== 'All' && rep.category !== filterCategory) return false;
      if (!q) return true;
      return (
        rep.title.toLowerCase().includes(q) ||
        rep.patientName.toLowerCase().includes(q) ||
        rep.category.toLowerCase().includes(q) ||
        rep.fileName.toLowerCase().includes(q)
      );
    });
  }, [reports, filterCategory, searchQuery]);

  const stats = useMemo(() => {
    const scans = reports.filter((r) => r.category === 'Ultrasound Scan').length;
    const labs = reports.filter(
      (r) => r.category === 'Blood Test' || r.category === 'Hormone Panel'
    ).length;
    const totalBytes = reports.reduce((sum, r) => sum + r.fileSize, 0);
    return { total: reports.length, scans, labs, totalBytes };
  }, [reports]);

  const buildWhatsappReportUrl = (rep: MedicalReport) => {
    const text = `Assalam-o-Alaikum Dr. Amna Zaigham, I have uploaded a medical report to share for my consultation.\nTitle: ${rep.title}\nCategory: ${rep.category}\nPatient: ${rep.patientName}\nDate: ${formatDateDisplay(rep.reportDate)}${rep.notes ? `\nNotes: ${rep.notes}` : ''}`;
    return `${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="page-transition max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-16 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-sm text-neutral-500">Gynae Care · Medical Records</p>
          <h1 className="mt-2 font-display font-semibold text-neutral-900 tracking-tight leading-[1.1] text-[clamp(2rem,3.6vw,3rem)] [text-wrap:balance]">
            Upload &amp; organize medical reports
          </h1>
          <p className="mt-3 text-base text-neutral-600 leading-relaxed">
            Store ultrasound scans, blood tests, hormone panels, and prescriptions privately on this device—ready to attach to your appointment or video consultation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/consultation')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-neutral-800 border border-neutral-300 hover:border-neutral-400 bg-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Video className="w-4 h-4 text-rose-900" aria-hidden="true" />
            Video Consult
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/appointments')}
            className="px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Attach to Appointment
          </button>
        </div>
      </div>

      {/* Vault Summary Strip */}
      <div className="mt-8 pt-6 pb-2 border-t border-neutral-200 grid grid-cols-2 md:grid-cols-4 gap-6">
        <div>
          <p className="text-xs text-neutral-500">Saved Reports</p>
          <p className="mt-1 text-xl font-semibold text-neutral-900 tabular-nums">{stats.total}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">Ultrasound Scans</p>
          <p className="mt-1 text-xl font-semibold text-neutral-900 tabular-nums">{stats.scans}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">Lab &amp; Hormone Tests</p>
          <p className="mt-1 text-xl font-semibold text-neutral-900 tabular-nums">{stats.labs}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">Device Storage Used</p>
          <p className="mt-1 text-xl font-semibold text-neutral-900 tabular-nums">
            {formatBytes(stats.totalBytes)}
          </p>
        </div>
      </div>

      {/* Upload Form Card */}
      <form
        onSubmit={handleUploadSubmit}
        className="mt-6 bg-white border border-neutral-200 rounded-xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Dropzone */}
        <div className="lg:col-span-5 flex flex-col">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`flex-1 min-h-[280px] rounded-xl border-2 border-dashed flex flex-col items-center justify-between p-6 text-center transition-colors cursor-pointer ${
              dragActive
                ? 'border-rose-900 bg-rose-50/60'
                : 'border-neutral-300 hover:border-rose-900/50 bg-[#FAFAFB]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) processFile(file);
              }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) processFile(file);
              }}
            />

            {selectedFile ? (
              <div className="flex-1 flex flex-col items-center justify-center space-y-3 py-4">
                {selectedFile.fileType.startsWith('image/') ? (
                  <img
                    src={selectedFile.dataUrl}
                    alt="Selected report preview"
                    className="w-32 h-32 object-cover rounded-lg border border-neutral-200 mx-auto shadow-xs"
                  />
                ) : (
                  <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-rose-50 text-rose-900">
                    <FileText className="w-7 h-7" aria-hidden="true" />
                  </span>
                )}
                <div>
                  <p className="text-sm font-medium text-neutral-900 break-all max-w-[260px]">
                    {selectedFile.fileName}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1 tabular-nums">
                    {formatBytes(selectedFile.fileSize)} · Ready to save
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="text-xs font-medium text-rose-900 hover:underline cursor-pointer"
                >
                  Choose a different file
                </button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center space-y-3 py-3">
                <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-rose-50 ring-1 ring-rose-900/15 text-rose-900">
                  <UploadCloud className="w-7 h-7" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <p className="text-sm md:text-base font-semibold text-neutral-900">
                    Drag &amp; drop your medical report
                  </p>
                  <p className="text-xs text-neutral-500 max-w-[260px] mx-auto leading-relaxed">
                    Choose a PDF or clear photo from your device, or snap one with your camera.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    Browse File
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      cameraInputRef.current?.click();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-neutral-800 bg-white border border-neutral-300 hover:border-rose-900/40 rounded-md transition-colors cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-rose-900" aria-hidden="true" />
                    Take Photo
                  </button>
                </div>

                <p className="text-[11px] text-neutral-500 pt-1">
                  PDF · JPG · PNG · WEBP · Max 5 MB
                </p>
              </div>
            )}

            {/* Accepted reports checklist inside dropzone */}
            <div className="w-full pt-4 mt-4 border-t border-neutral-200/80 text-left space-y-1.5">
              {[
                'Ultrasound scans (OB, Pelvic, Anomaly)',
                'Blood, sugar & hormone panels (CBC, PCOS, TSH)',
                'Prescriptions & hospital discharge slips',
              ].map((item) => (
                <p key={item} className="flex items-start gap-2 text-xs text-neutral-600">
                  <Check className="w-3.5 h-3.5 text-rose-900 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Metadata Inputs */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="report-title" className="block text-xs font-medium text-neutral-700 mb-1.5">
                Report Title *
              </label>
              <input
                id="report-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 20-Week Anomaly Scan"
                className="w-full h-11 px-3.5 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
              />
            </div>

            <div>
              <label htmlFor="report-patient" className="block text-xs font-medium text-neutral-700 mb-1.5">
                Patient Name
              </label>
              <input
                id="report-patient"
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Fatima Noor"
                className="w-full h-11 px-3.5 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
              />
            </div>

            <div>
              <label htmlFor="report-category" className="block text-xs font-medium text-neutral-700 mb-1.5">
                Category
              </label>
              <select
                id="report-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ReportCategory)}
                className="w-full h-11 px-3.5 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="report-date" className="block text-xs font-medium text-neutral-700 mb-1.5">
                Report Date
              </label>
              <input
                id="report-date"
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-white border border-neutral-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
              />
            </div>
          </div>

          <div>
            <label htmlFor="report-notes" className="block text-xs font-medium text-neutral-700 mb-1.5">
              Optional Notes
            </label>
            <textarea
              id="report-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Lab name, doctor remark, or specific value you want reviewed."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900 resize-y"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-md px-4 py-2.5">
              {errorMsg}
            </p>
          )}
          {successMsg && (
            <p className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-4 py-2.5">
              {successMsg}
            </p>
          )}

          <div className="pt-1 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              className="px-6 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Save Report
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
              <Lock className="w-3.5 h-3.5 text-neutral-400" aria-hidden="true" />
              Stored privately in your browser only.
            </span>
          </div>
        </div>
      </form>

      {/* Helpful Upload & Consultation Guide */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-t border-b border-neutral-200">
        <div className="space-y-1">
          <p className="text-xs font-medium text-rose-900 tabular-nums">01.</p>
          <h2 className="text-sm font-semibold text-neutral-900 font-sans">Take clear, bright photos</h2>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Lay paper reports flat under daylight with zero shadows so Dr. Amna Zaigham can read every lab value clearly.
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium text-rose-900 tabular-nums">02.</p>
          <h2 className="text-sm font-semibold text-neutral-900 font-sans">Label with exact date</h2>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Include the scan or test date so previous trimesters, hemoglobin levels, or hormone panels stay ordered properly.
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium text-rose-900 tabular-nums">03.</p>
          <h2 className="text-sm font-semibold text-neutral-900 font-sans">Link before your visit</h2>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Attach saved reports when booking an appointment, opening the Video Room, or sending directly via WhatsApp.
          </p>
        </div>
      </div>

      {/* Vault List */}
      <section className="mt-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-neutral-100 rounded-lg w-fit">
            {(['All', ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterCategory === cat
                    ? 'bg-white text-neutral-950 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reports..."
              aria-label="Search uploaded reports"
              className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
            />
          </div>
        </div>

        {filteredReports.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-8 md:p-10">
            <div className="text-center max-w-lg mx-auto">
              <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-rose-50 ring-1 ring-rose-900/15 text-rose-900 mx-auto mb-3.5">
                <FileText className="w-6 h-6" aria-hidden="true" />
              </span>
              <p className="font-display text-2xl font-semibold text-neutral-900">
                {reports.length === 0 ? 'Start your medical records folder' : 'No matching reports found'}
              </p>
              <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">
                {reports.length === 0
                  ? 'Select a common report category below to upload your scans, lab slips, or prescriptions directly.'
                  : 'Try adjusting your search query or switching back to All categories.'}
              </p>
            </div>

            {reports.length === 0 ? (
              <>
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {(
                    [
                      {
                        cat: 'Ultrasound Scan' as ReportCategory,
                        label: 'Ultrasound Scan',
                        hint: 'OB, growth, pelvic & anomaly',
                        Icon: ScanLine,
                      },
                      {
                        cat: 'Blood Test' as ReportCategory,
                        label: 'Blood Test (CBC)',
                        hint: 'Hemoglobin, sugar, urine routine',
                        Icon: Droplets,
                      },
                      {
                        cat: 'Hormone Panel' as ReportCategory,
                        label: 'Hormone / PCOS Panel',
                        hint: 'TSH, prolactin, LH, FSH, AMH',
                        Icon: Activity,
                      },
                      {
                        cat: 'Prescription' as ReportCategory,
                        label: 'Prescription Slip',
                        hint: 'Past doctor visits & medicines',
                        Icon: ClipboardList,
                      },
                    ]
                  ).map(({ cat, label, hint, Icon }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setCategory(cat);
                        setTitle(label);
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                        window.setTimeout(() => fileInputRef.current?.click(), 250);
                      }}
                      className="group text-left p-5 rounded-xl border border-neutral-200 hover:border-rose-900/50 bg-[#FAFAFB] hover:bg-rose-50/40 transition-all duration-150 cursor-pointer flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white border border-neutral-200 text-rose-900 group-hover:border-rose-900/30 transition-colors">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <Plus className="w-4 h-4 text-neutral-400 group-hover:text-rose-900 shrink-0" aria-hidden="true" />
                      </div>
                      <div>
                        <span className="block text-sm font-semibold text-neutral-900 group-hover:text-rose-900">
                          {label}
                        </span>
                        <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{hint}</p>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      window.scrollTo({ top: 180, behavior: 'smooth' });
                      window.setTimeout(() => fileInputRef.current?.click(), 250);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer"
                  >
                    <UploadCloud className="w-4 h-4" aria-hidden="true" />
                    Upload First Report
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-neutral-800 bg-white border border-neutral-300 hover:border-rose-900/40 rounded-md transition-colors cursor-pointer"
                  >
                    <Camera className="w-4 h-4 text-rose-900" aria-hidden="true" />
                    Scan With Camera
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setFilterCategory('All');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 text-xs font-medium text-rose-900 border border-rose-200 bg-rose-50 hover:bg-rose-100 rounded-md cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map((rep) => (
              <article
                key={rep.id}
                className="bg-white border border-neutral-200 rounded-xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setPreviewReport(rep)}
                  className="block w-full aspect-[16/10] bg-neutral-100 border-b border-neutral-100 overflow-hidden cursor-pointer"
                  aria-label={`Preview ${rep.title}`}
                >
                  {rep.fileType.startsWith('image/') ? (
                    <img
                      src={rep.dataUrl}
                      alt={rep.title}
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-neutral-500 p-4">
                      <FileText className="w-9 h-9 text-rose-900/60 mb-1.5" aria-hidden="true" />
                      <span className="text-xs font-medium">PDF Document</span>
                    </div>
                  )}
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-xs text-neutral-500 tabular-nums">
                      {rep.category} · {formatDateDisplay(rep.reportDate)}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-neutral-900 truncate">
                      {rep.title}
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1 tabular-nums">
                      {rep.patientName} · {formatBytes(rep.fileSize)}
                    </p>
                    {rep.notes && (
                      <p className="text-xs text-neutral-600 mt-2 line-clamp-2">{rep.notes}</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setPreviewReport(rep)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-900 hover:underline cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        View
                      </button>
                      <a
                        href={rep.dataUrl}
                        download={rep.fileName}
                        className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-950"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        Download
                      </a>
                      <a
                        href={buildWhatsappReportUrl(rep)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:underline"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Share
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteReport(rep.id)}
                      aria-label={`Delete ${rep.title}`}
                      className="p-1.5 text-neutral-400 hover:text-rose-800 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Doctor Report Review Banner featuring real cleaned consultation room */}
      <section className="mt-12 bg-white border border-neutral-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5">
          <ClinicImage
            src={CLINIC_IMAGES.consult}
            alt="Dr. Amna Zaigham consultation room with ultrasound machine"
            containerClassName="aspect-[16/10] lg:aspect-auto lg:h-full w-full"
          />
        </div>
        <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-center space-y-4">
          <p className="text-xs text-neutral-500">
            In-Clinic &amp; Remote Review · {CLINIC_INFO.addressLine1}
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-neutral-900 tracking-tight [text-wrap:balance]">
            Have your reports reviewed by {CLINIC_INFO.doctorName}
          </h2>
          <p className="text-sm text-neutral-600 leading-relaxed max-w-xl">
            Once your ultrasound scans or blood tests are saved, attach them to an appointment slot or walk through every value clearly during an online video consultation—no repeat hospital trips needed for routine follow-ups.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/consultation')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer"
            >
              Start Video Consult
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              href={`${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent('Assalam-o-Alaikum, I would like to have my medical reports reviewed by Dr. Amna Zaigham.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-neutral-800 border border-neutral-300 hover:border-neutral-400 bg-white rounded-md transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              Message {CLINIC_INFO.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      {/* Report Full Preview Modal */}
      {previewReport && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewReport.title}
          className="fixed inset-0 z-50 bg-neutral-950/85 backdrop-blur-xs flex items-center justify-center p-4 md:p-8"
          onClick={() => setPreviewReport(null)}
        >
          <div
            className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-neutral-200">
              <div className="min-w-0">
                <p className="text-xs text-neutral-500 tabular-nums">
                  {previewReport.category} · {formatDateDisplay(previewReport.reportDate)} · {formatBytes(previewReport.fileSize)}
                </p>
                <h3 className="text-base font-semibold text-neutral-900 truncate">{previewReport.title}</h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={buildWhatsappReportUrl(previewReport)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-md"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  WhatsApp
                </a>
                <a
                  href={previewReport.dataUrl}
                  download={previewReport.fileName}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewReport(null)}
                  aria-label="Close preview"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-neutral-100 p-4 flex items-center justify-center">
              {previewReport.fileType.startsWith('image/') ? (
                <img
                  src={previewReport.dataUrl}
                  alt={previewReport.title}
                  className="max-h-[68vh] w-auto object-contain rounded-md border border-neutral-200 bg-white"
                />
              ) : (
                <iframe
                  title={previewReport.title}
                  src={previewReport.dataUrl}
                  className="w-full h-[68vh] rounded-md border border-neutral-200 bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
