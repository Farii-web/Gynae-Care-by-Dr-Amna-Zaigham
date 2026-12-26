import { useMemo, useState, type FormEvent } from 'react';
import { Calendar, CheckCircle2, FileText, Printer, Video, MapPin, Trash2 } from 'lucide-react';
import { CLINIC_INFO, EVENING_SLOTS, MORNING_SLOTS, SERVICES } from '../data/clinicData';
import type { Appointment, MedicalReport, PageRoute, VisitType } from '../types';
import { formatDateDisplay, generateReference, getUpcomingDates } from '../utils/storage';

interface AppointmentsPageProps {
  appointments: Appointment[];
  reports: MedicalReport[];
  preselectedServiceId?: string;
  preselectedVisitType?: VisitType;
  onAddAppointment: (appointment: Appointment) => { ok: boolean; error?: string };
  onUpdateStatus: (id: string, status: Appointment['status']) => void;
  onDeleteAppointment: (id: string) => void;
  onNavigate: (route: PageRoute) => void;
  onJoinVideo: (appointment: Appointment) => void;
}

export function AppointmentsPage({
  appointments,
  reports,
  preselectedServiceId,
  preselectedVisitType,
  onAddAppointment,
  onUpdateStatus,
  onDeleteAppointment,
  onNavigate,
  onJoinVideo,
}: AppointmentsPageProps) {
  const upcomingDates = useMemo(() => getUpcomingDates(14), []);

  const [tab, setTab] = useState<'book' | 'manage'>('book');
  const [visitType, setVisitType] = useState<VisitType>(preselectedVisitType ?? 'clinic');
  const [serviceId, setServiceId] = useState<string>(preselectedServiceId ?? SERVICES[0].id);
  const [selectedDate, setSelectedDate] = useState<string>(upcomingDates[0]?.iso ?? '');
  const [timeSlot, setTimeSlot] = useState<string>('');
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [notes, setNotes] = useState('');
  const [attachedReportIds, setAttachedReportIds] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);

  const takenSlots = useMemo(() => {
    const set = new Set<string>();
    appointments.forEach((a) => {
      if (a.date === selectedDate && a.status !== 'Cancelled') {
        set.add(a.timeSlot);
      }
    });
    return set;
  }, [appointments, selectedDate]);

  const selectedService = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];

  const toggleReportAttach = (id: string) => {
    setAttachedReportIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = patientName.trim();
    const cleanPhone = phone.replace(/[^0-9+]/g, '');

    if (cleanName.length < 2) {
      setErrorMsg('Please enter the patient’s full name.');
      return;
    }
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid mobile number (e.g. 0300-1234567).');
      return;
    }
    if (!selectedDate) {
      setErrorMsg('Please choose an appointment date.');
      return;
    }
    if (!timeSlot) {
      setErrorMsg('Please select an available time slot.');
      return;
    }
    if (takenSlots.has(timeSlot)) {
      setErrorMsg('This time slot is already booked. Please select another slot.');
      return;
    }

    const newAppointment: Appointment = {
      id: `apt_${Date.now()}`,
      reference: generateReference('GC'),
      patientName: cleanName,
      phone: phone.trim(),
      age: age.trim(),
      serviceId: selectedService.id,
      serviceTitle: selectedService.title,
      visitType,
      date: selectedDate,
      timeSlot,
      notes: notes.trim(),
      attachedReportIds,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    const result = onAddAppointment(newAppointment);
    if (!result.ok) {
      setErrorMsg(result.error ?? 'Could not save appointment.');
      return;
    }

    setConfirmedAppointment(newAppointment);
    setPatientName('');
    setPhone('');
    setAge('');
    setNotes('');
    setTimeSlot('');
    setAttachedReportIds([]);
  };

  const handleWhatsappShare = (apt: Appointment) => {
    const text = `Assalam-o-Alaikum, I booked an appointment at Gynae Care.\nRef: ${apt.reference}\nPatient: ${apt.patientName}\nType: ${apt.visitType === 'video' ? 'Online Video Consultation' : 'In-Clinic Visit'}\nService: ${apt.serviceTitle}\nDate: ${formatDateDisplay(apt.date)}\nTime: ${apt.timeSlot}\nPhone: ${apt.phone}`;
    return `${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="page-transition max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-16 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-sm text-neutral-500">Gynae Care · Scheduling</p>
          <h1 className="mt-2 font-display font-semibold text-neutral-900 tracking-tight leading-[1.1] text-[clamp(2rem,3.6vw,3rem)] [text-wrap:balance]">
            Book an appointment with Dr. Amna Zaigham
          </h1>
          <p className="mt-3 text-base text-neutral-600 leading-relaxed">
            Reserve an in-clinic visit at Abdullahpur, Faisalabad or schedule an online video consultation from home.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg w-fit no-print">
          <button
            type="button"
            onClick={() => {
              setTab('book');
              setConfirmedAppointment(null);
            }}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'book' ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            New Booking
          </button>
          <button
            type="button"
            onClick={() => setTab('manage')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              tab === 'manage' ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            My Bookings ({appointments.length})
          </button>
        </div>
      </div>

      {/* Confirmation Screen */}
      {tab === 'book' && confirmedAppointment && (
        <div className="mt-10 bg-white border border-neutral-200 rounded-xl p-6 md:p-10 max-w-2xl">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs text-neutral-500 tabular-nums">Reference · {confirmedAppointment.reference}</p>
              <h2 className="mt-1 font-display text-2xl md:text-3xl font-semibold text-neutral-900">
                Appointment confirmed
              </h2>
              <p className="mt-1.5 text-sm text-neutral-600">
                Your booking slip is saved below. You can also send this summary to our reception WhatsApp ({CLINIC_INFO.phoneDisplay}) for instant desk confirmation.
              </p>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 border-t border-b border-neutral-200 py-6 text-sm">
            <div>
              <dt className="text-xs text-neutral-500">Patient Name</dt>
              <dd className="mt-1 font-medium text-neutral-900">{confirmedAppointment.patientName}</dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">Phone Number</dt>
              <dd className="mt-1 font-medium text-neutral-900 tabular-nums">{confirmedAppointment.phone}</dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">Consultation Type</dt>
              <dd className="mt-1 font-medium text-neutral-900">
                {confirmedAppointment.visitType === 'video' ? 'Online Video Consultation' : 'In-Clinic Visit'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">Department / Care</dt>
              <dd className="mt-1 font-medium text-neutral-900">{confirmedAppointment.serviceTitle}</dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">Date</dt>
              <dd className="mt-1 font-medium text-neutral-900 tabular-nums">
                {formatDateDisplay(confirmedAppointment.date)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">Time Slot</dt>
              <dd className="mt-1 font-medium text-neutral-900 tabular-nums">{confirmedAppointment.timeSlot}</dd>
            </div>
            {confirmedAppointment.attachedReportIds.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-neutral-500">Attached Reports</dt>
                <dd className="mt-1 font-medium text-neutral-900 tabular-nums">
                  {confirmedAppointment.attachedReportIds.length} medical {confirmedAppointment.attachedReportIds.length === 1 ? 'report' : 'reports'} linked
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-7 flex flex-wrap items-center gap-3 no-print">
            <a
              href={handleWhatsappShare(confirmedAppointment)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Confirm via WhatsApp
            </a>
            {confirmedAppointment.visitType === 'video' && (
              <button
                type="button"
                onClick={() => onJoinVideo(confirmedAppointment)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-neutral-800 border border-neutral-300 hover:border-neutral-400 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Video className="w-4 h-4" aria-hidden="true" />
                Open Video Room
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-neutral-700 border border-neutral-300 hover:border-neutral-400 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Print Slip
            </button>
            <button
              type="button"
              onClick={() => setConfirmedAppointment(null)}
              className="px-4 py-2.5 text-sm font-medium text-neutral-600 hover:text-neutral-950 cursor-pointer"
            >
              Book another
            </button>
          </div>
        </div>
      )}

      {/* Booking Form */}
      {tab === 'book' && !confirmedAppointment && (
        <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-9">
            {/* Step 1: Visit Type */}
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-neutral-900 font-sans">1. Consultation mode</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setVisitType('clinic')}
                  className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                    visitType === 'clinic'
                      ? 'border-rose-900 bg-rose-50/50'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
                    <MapPin className="w-4 h-4 text-rose-900" aria-hidden="true" />
                    In-Clinic Visit
                  </div>
                  <p className="mt-1.5 text-xs text-neutral-600 leading-relaxed">
                    Main Bazar, Abdullahpur, Faisalabad. Ultrasound and physical exams available.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setVisitType('video')}
                  className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                    visitType === 'video'
                      ? 'border-rose-900 bg-rose-50/50'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
                    <Video className="w-4 h-4 text-rose-900" aria-hidden="true" />
                    Online Video Consultation
                  </div>
                  <p className="mt-1.5 text-xs text-neutral-600 leading-relaxed">
                    Speak remotely with Dr. Amna Zaigham and review uploaded lab reports from home.
                  </p>
                </button>
              </div>
            </section>

            {/* Step 2: Department / Service */}
            <section className="space-y-3">
              <label htmlFor="service-select" className="block text-sm font-semibold text-neutral-900">
                2. Select service or care reason
              </label>
              <select
                id="service-select"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-white border border-neutral-300 rounded-md text-neutral-900 focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
              >
                {SERVICES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.number}. {s.title} ({s.duration})
                  </option>
                ))}
              </select>
            </section>

            {/* Step 3: Date Selection */}
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-neutral-900 font-sans">
                3. Choose date <span className="font-normal text-neutral-500">· Mon–Sat</span>
              </h2>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {upcomingDates.map((d) => {
                  const active = selectedDate === d.iso;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => {
                        setSelectedDate(d.iso);
                        setTimeSlot('');
                      }}
                      className={`py-3 px-2 rounded-lg border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-rose-900 border-rose-900 text-white'
                          : 'bg-white border-neutral-200 text-neutral-800 hover:border-neutral-400'
                      }`}
                    >
                      <span className={`block text-[11px] ${active ? 'text-rose-100' : 'text-neutral-500'}`}>
                        {d.weekday}
                      </span>
                      <span className="block text-base font-semibold tabular-nums mt-0.5">{d.day}</span>
                      <span className={`block text-[11px] ${active ? 'text-rose-100' : 'text-neutral-500'}`}>
                        {d.month}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 4: Time Slot */}
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-neutral-900 font-sans">4. Choose available time slot</h2>

              <div className="space-y-2.5">
                <p className="text-xs text-neutral-500">Morning session · {CLINIC_INFO.morningHours}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {MORNING_SLOTS.map((slot) => {
                    const booked = takenSlots.has(slot);
                    const active = timeSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={booked}
                        onClick={() => setTimeSlot(slot)}
                        className={`py-2.5 px-3 text-sm font-medium rounded-md border tabular-nums transition-colors whitespace-nowrap ${
                          booked
                            ? 'bg-neutral-100 border-neutral-200 text-neutral-400 line-through cursor-not-allowed'
                            : active
                              ? 'bg-rose-900 border-rose-900 text-white cursor-pointer'
                              : 'bg-white border-neutral-200 text-neutral-800 hover:border-rose-900/50 cursor-pointer'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <p className="text-xs text-neutral-500">Evening session · {CLINIC_INFO.eveningHours}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {EVENING_SLOTS.map((slot) => {
                    const booked = takenSlots.has(slot);
                    const active = timeSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={booked}
                        onClick={() => setTimeSlot(slot)}
                        className={`py-2.5 px-3 text-sm font-medium rounded-md border tabular-nums transition-colors whitespace-nowrap ${
                          booked
                            ? 'bg-neutral-100 border-neutral-200 text-neutral-400 line-through cursor-not-allowed'
                            : active
                              ? 'bg-rose-900 border-rose-900 text-white cursor-pointer'
                              : 'bg-white border-neutral-200 text-neutral-800 hover:border-rose-900/50 cursor-pointer'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Step 5: Patient Details */}
            <section className="space-y-4 pt-2 border-t border-neutral-200">
              <h2 className="text-sm font-semibold text-neutral-900 font-sans pt-4">5. Patient information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="patient-name" className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="patient-name"
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. Ayesha Siddiqui"
                    className="w-full h-11 px-3.5 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
                  />
                </div>
                <div>
                  <label htmlFor="patient-phone" className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    id="patient-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full h-11 px-3.5 text-sm bg-white border border-neutral-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
                  />
                </div>
                <div>
                  <label htmlFor="patient-age" className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Age (optional)
                  </label>
                  <input
                    id="patient-age"
                    type="number"
                    min={10}
                    max={100}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g. 28"
                    className="w-full h-11 px-3.5 text-sm bg-white border border-neutral-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="patient-notes" className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Symptoms or Notes for Doctor (optional)
                </label>
                <textarea
                  id="patient-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share brief concern, pregnancy week, or questions for Dr. Amna Zaigham."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900 resize-y"
                />
              </div>

              {/* Link uploaded medical reports */}
              <div className="pt-2">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <span className="text-xs font-medium text-neutral-700">
                    Attach uploaded medical reports (optional)
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/reports')}
                    className="text-xs font-medium text-rose-900 hover:underline cursor-pointer"
                  >
                    Upload new report
                  </button>
                </div>
                {reports.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    No reports uploaded yet. You can upload ultrasound or lab reports on the Reports page first.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {reports.map((rep) => {
                      const checked = attachedReportIds.includes(rep.id);
                      return (
                        <label
                          key={rep.id}
                          className={`flex items-center gap-3 p-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                            checked
                              ? 'border-rose-900 bg-rose-50/40'
                              : 'border-neutral-200 bg-white hover:border-neutral-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleReportAttach(rep.id)}
                            className="accent-rose-900 w-4 h-4"
                          />
                          <FileText className="w-4 h-4 text-neutral-500 shrink-0" aria-hidden="true" />
                          <span className="truncate font-medium text-neutral-800">{rep.title}</span>
                          <span className="text-xs text-neutral-500 ml-auto whitespace-nowrap">
                            {rep.category}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {errorMsg && (
              <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-md px-4 py-3">
                {errorMsg}
              </p>
            )}
          </div>

          {/* Sticky Booking Summary Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 bg-white border border-neutral-200 rounded-xl p-6 space-y-5">
              <div>
                <p className="text-xs text-neutral-500">Booking Summary</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-neutral-900">
                  {CLINIC_INFO.doctorName}
                </h3>
              </div>

              <dl className="space-y-3 text-sm border-t border-b border-neutral-100 py-4">
                <div className="flex justify-between gap-4">
                  <dt className="text-neutral-500">Mode</dt>
                  <dd className="font-medium text-neutral-900 text-right">
                    {visitType === 'video' ? 'Online Video' : 'In-Clinic'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-neutral-500">Service</dt>
                  <dd className="font-medium text-neutral-900 text-right max-w-[190px]">
                    {selectedService.title}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-neutral-500">Date</dt>
                  <dd className="font-medium text-neutral-900 text-right tabular-nums">
                    {selectedDate ? formatDateDisplay(selectedDate) : 'Not selected'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-neutral-500">Time</dt>
                  <dd className="font-medium text-neutral-900 text-right tabular-nums">
                    {timeSlot || 'Choose slot'}
                  </dd>
                </div>
                {attachedReportIds.length > 0 && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-neutral-500">Reports</dt>
                    <dd className="font-medium text-neutral-900 tabular-nums">
                      {attachedReportIds.length} attached
                    </dd>
                  </div>
                )}
              </dl>

              <button
                type="submit"
                className="w-full py-3 px-4 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-900/50 focus-visible:ring-offset-2"
              >
                Confirm Appointment
              </button>

              <p className="text-xs text-neutral-500 leading-relaxed">
                For urgent labor or emergency delivery at any hour, please call{' '}
                <a href={`tel:${CLINIC_INFO.phoneIntl}`} className="text-rose-900 font-medium tabular-nums">
                  {CLINIC_INFO.phoneDisplay}
                </a>{' '}
                directly.
              </p>
            </div>
          </aside>
        </form>
      )}

      {/* Manage Saved Appointments Tab */}
      {tab === 'manage' && (
        <div className="mt-10">
          {appointments.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center max-w-xl">
              <Calendar className="w-8 h-8 text-neutral-400 mx-auto mb-3" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-neutral-900">No appointments booked yet</h2>
              <p className="mt-2 text-sm text-neutral-600">
                Book an in-clinic visit or online video consultation to view and manage your schedule here.
              </p>
              <button
                type="button"
                onClick={() => setTab('book')}
                className="mt-5 px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer"
              >
                Book Appointment
              </button>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
              {appointments.map((apt) => (
                <article
                  key={apt.id}
                  className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                      <span className="font-medium text-neutral-700 tabular-nums">{apt.reference}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatDateDisplay(apt.date)} at {apt.timeSlot}</span>
                      <span aria-hidden="true">·</span>
                      <span>{apt.visitType === 'video' ? 'Online Video' : 'In-Clinic'}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          apt.status === 'Confirmed'
                            ? 'text-emerald-800 font-medium'
                            : apt.status === 'Completed'
                              ? 'text-neutral-700 font-medium'
                              : 'text-rose-800 font-medium'
                        }
                      >
                        {apt.status}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-neutral-900">
                      {apt.patientName} — {apt.serviceTitle}
                    </h3>
                    <p className="text-sm text-neutral-600 tabular-nums">
                      {apt.phone}
                      {apt.attachedReportIds.length > 0 && ` · ${apt.attachedReportIds.length} report(s) attached`}
                    </p>
                    {apt.notes && <p className="text-sm text-neutral-500 max-w-2xl">{apt.notes}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {apt.visitType === 'video' && apt.status === 'Confirmed' && (
                      <button
                        type="button"
                        onClick={() => onJoinVideo(apt)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Video className="w-3.5 h-3.5" aria-hidden="true" />
                        Open Video Room
                      </button>
                    )}
                    {apt.status === 'Confirmed' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(apt.id, 'Completed')}
                          className="px-3.5 py-2 text-xs font-medium text-neutral-700 border border-neutral-300 hover:bg-neutral-50 rounded-md cursor-pointer whitespace-nowrap"
                        >
                          Mark Completed
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(apt.id, 'Cancelled')}
                          className="px-3.5 py-2 text-xs font-medium text-rose-800 border border-rose-200 hover:bg-rose-50 rounded-md cursor-pointer whitespace-nowrap"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteAppointment(apt.id)}
                      aria-label={`Delete appointment ${apt.reference}`}
                      className="p-2 text-neutral-400 hover:text-rose-800 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
