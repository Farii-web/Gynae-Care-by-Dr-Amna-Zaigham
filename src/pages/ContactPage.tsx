import { useState, type FormEvent } from 'react';
import { CheckCircle2, ExternalLink, MapPin, Phone, Clock } from 'lucide-react';
import { ClinicLocationMap } from '../components/ClinicLocationMap';
import { GoogleReviewsSection } from '../components/GoogleReviewsSection';
import { CLINIC_INFO } from '../data/clinicData';
import type { ContactInquiry, PageRoute } from '../types';

interface ContactPageProps {
  onAddInquiry: (inquiry: ContactInquiry) => void;
  onNavigate: (route: PageRoute) => void;
}

export function ContactPage({ onAddInquiry, onNavigate }: ContactPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Appointment Inquiry');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (name.trim().length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (phone.replace(/[^0-9+]/g, '').length < 10) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (message.trim().length < 5) {
      setErrorMsg('Please write a short message or question.');
      return;
    }

    onAddInquiry({
      id: `inq_${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      subject,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    });

    setName('');
    setPhone('');
    setMessage('');
    setSubmitted(true);
  };

  return (
    <div className="page-transition max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-16 pb-12">
      <div className="max-w-2xl">
        <p className="text-sm text-neutral-500">Gynae Care · Faisalabad</p>
        <h1 className="mt-2 font-display font-semibold text-neutral-900 tracking-tight leading-[1.1] text-[clamp(2rem,3.6vw,3rem)] [text-wrap:balance]">
          Visit or contact our clinic
        </h1>
        <p className="mt-3 text-base text-neutral-600 leading-relaxed">
          Located conveniently on Main Bazar, Abdullahpur, Faisalabad with morning, evening, and 24-hour maternity delivery access.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Interactive Clinic Map + Details */}
        <div className="lg:col-span-6 space-y-6">
          <ClinicLocationMap heightClass="h-[220px] sm:h-[240px]" compactFooter />

          <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-100">
            <div className="p-5 flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-rose-900 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500">Hospital Address</p>
                <p className="text-sm md:text-base font-medium text-neutral-900">
                  {CLINIC_INFO.fullAddress}
                </p>
                <a
                  href={CLINIC_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-900 hover:underline pt-1"
                >
                  Open in Google Maps
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="p-5 flex items-start gap-3.5">
              <Phone className="w-5 h-5 text-rose-900 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500">Phone &amp; WhatsApp</p>
                <a
                  href={`tel:${CLINIC_INFO.phoneIntl}`}
                  className="block text-base font-semibold text-neutral-900 hover:text-rose-900 tabular-nums"
                >
                  {CLINIC_INFO.phoneDisplay}
                </a>
                <a
                  href={`${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent('Assalam-o-Alaikum, I would like to ask about Dr. Amna Zaigham clinic timings.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-900 hover:underline"
                >
                  Message on WhatsApp
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="p-5 flex items-start gap-3.5">
              <Clock className="w-5 h-5 text-rose-900 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1 text-sm">
                <p className="text-xs font-medium text-neutral-500">Visiting Hours</p>
                <p className="text-neutral-900 font-medium">{CLINIC_INFO.days}</p>
                <p className="text-neutral-600 tabular-nums">Morning: {CLINIC_INFO.morningHours}</p>
                <p className="text-neutral-600 tabular-nums">Evening: {CLINIC_INFO.eveningHours}</p>
                <p className="text-neutral-800 font-medium pt-1">Emergency &amp; Delivery: 24 Hours</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Validated Message Form */}
        <div className="lg:col-span-6 bg-white border border-neutral-200 rounded-xl p-6 md:p-8">
          <p className="text-xs text-neutral-500">Patient Support</p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-neutral-900">
            Send a message to reception
          </h2>
          <p className="mt-1.5 text-sm text-neutral-600">
            Ask about checkup fees, ultrasound preparation, maternity admission packages, or follow-up timings.
          </p>

          {submitted ? (
            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3 text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Message saved</p>
                  <p className="mt-0.5 text-emerald-800">
                    For the fastest reply from our desk, call or message us directly on {CLINIC_INFO.phoneDisplay}.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 text-sm font-medium text-neutral-800 border border-neutral-300 rounded-md hover:bg-neutral-50 cursor-pointer"
                >
                  Send another message
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/appointments')}
                  className="px-4 py-2 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md cursor-pointer"
                >
                  Book Appointment
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Your Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full h-11 px-3.5 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
                />
              </div>

              <div>
                <label htmlFor="contact-phone" className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Mobile Number *
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full h-11 px-3.5 text-sm bg-white border border-neutral-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
                />
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Topic
                </label>
                <select
                  id="contact-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900"
                >
                  <option>Appointment Inquiry</option>
                  <option>Maternity &amp; Delivery Package</option>
                  <option>Online Video Consultation</option>
                  <option>Lab &amp; Ultrasound Timings</option>
                  <option>General Question</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our clinic help you?"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-900/30 focus:border-rose-900 resize-y"
                />
              </div>

              {errorMsg && (
                <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-md px-4 py-2.5">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 px-5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Live Google Reviews Section */}
      <section className="mt-14 pt-12 border-t border-neutral-200/80">
        <GoogleReviewsSection
          eyebrow="Patient Experiences"
          heading="Reviews from Google Maps"
          description="Feedback shared directly on Google by patients and families who visited Gynae Care by Dr. Amna Zaigham."
        />
      </section>
    </div>
  );
}
