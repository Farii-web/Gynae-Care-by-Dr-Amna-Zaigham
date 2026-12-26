import { useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react';
import { Download, Eye, FileText, Trash2, UploadCloud, X, Search } from 'lucide-react';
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

        <button
          type="button"
          onClick={() => onNavigate('/appointments')}
          className="px-5 py-2.5 text-sm font-medium text-neutral-800 border border-neutral-300 hover:border-neutral-400 bg-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer w-fit"
        >
          Attach to Appointment
        </button>
      </div>

      {/* Upload Form Card */}
      <form
        onSubmit={handleUploadSubmit}
        className="mt-10 bg-white border border-neutral-200 rounded-xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Dropzone */}
        <div className="lg:col-span-5">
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
            className={`h-full min-h-[220px] rounded-xl border-2 border-dashed flex flex-col items-center justify-center p-6 text-center transition-colors cursor-pointer ${
              dragActive
                ? 'border-rose-900 bg-rose-50/50'
                : 'border-neutral-300 hover:border-rose-900/50 bg-neutral-50/60'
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
            {selectedFile ? (
              <div className="space-y-3">
                {selectedFile.fileType.startsWith('image/') ? (
                  <img
                    src={selectedFile.dataUrl}
                    alt="Selected report preview"
                    className="w-28 h-28 object-cover rounded-lg border border-neutral-200 mx-auto"
                  />
                ) : (
                  <FileText className="w-10 h-10 text-rose-900 mx-auto" aria-hidden="true" />
                )}
                <div>
                  <p className="text-sm font-medium text-neutral-900 break-all">{selectedFile.fileName}</p>
                  <p className="text-xs text-neutral-500 mt-0.5 tabular-nums">
                    {formatBytes(selectedFile.fileSize)} · Click to replace
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <UploadCloud className="w-9 h-9 text-rose-900/70 mx-auto" aria-hidden="true" />
                <p className="text-sm font-medium text-neutral-900">
                  Drag and drop report, or click to browse
                </p>
                <p className="text-xs text-neutral-500">
                  Supports PDF, JPG, PNG, WEBP · Max 5 MB per file
                </p>
              </div>
            )}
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
            <span className="text-xs text-neutral-500">
              Files stay strictly in your browser storage.
            </span>
          </div>
        </div>
      </form>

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
          <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center">
            <FileText className="w-8 h-8 text-neutral-400 mx-auto mb-3" aria-hidden="true" />
            <p className="text-base font-medium text-neutral-900">
              {reports.length === 0 ? 'No medical reports uploaded yet' : 'No matching reports found'}
            </p>
            <p className="text-sm text-neutral-500 mt-1">
              {reports.length === 0
                ? 'Use the upload box above to store your scans, lab tests, or prescriptions.'
                : 'Try adjusting your search or category filter.'}
            </p>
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
                    <div className="flex items-center gap-3">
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
