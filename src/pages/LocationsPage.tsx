import React, { useState } from 'react';
import { Clock, MapPin, Phone, CheckCircle2 } from 'lucide-react';
import { KITCHEN_LOCATIONS, validateCateringInquiry } from '../utils/catalogLogic';
import { Footer } from '../components/Footer';

export function LocationsPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [guests, setGuests] = useState('25');
  const [eventDate, setEventDate] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateCateringInquiry({ name, email, guests, eventDate, message });
    if (Object.keys(errs).length > 0) {
      setErrors(errs as Record<string, string>);
      return;
    }
    setErrors({});
    setSubmittedRef(`CAT-${Math.floor(1000 + Math.random() * 9000)}`);
    setName('');
    setEmail('');
    setEventDate('');
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-[#110E09] text-[#F6EEDC] pt-24">
      <main className="max-w-[1320px] mx-auto px-6 md:px-12 pb-20">
        <div className="pb-10 border-b border-[rgba(246,238,220,0.12)]">
          <p className="font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase text-[#E3B23C] m-0">
            Cozinhas em São Paulo
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl uppercase tracking-tight text-[#F6EEDC] mt-3 mb-0 headline-stroke">
            Endereços &amp; Eventos
          </h1>
          <p className="font-display text-lg text-[#F6EEDC]/75 mt-3 mb-0 max-w-2xl">
            Sente-se no balcão de aço, retire seu pedido expresso ou contrate nossa equipe de
            chapa móvel para produções, estúdios e eventos privados.
          </p>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-7 pt-10">
          {KITCHEN_LOCATIONS.map((loc) => (
            <article
              key={loc.id}
              className="p-7 rounded-2xl bg-[#18140E] border border-[rgba(246,238,220,0.12)] flex flex-col justify-between gap-5"
            >
              <div>
                <div className="font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase text-[#E3B23C]">
                  {loc.neighborhood} · {loc.prepWait}
                </div>
                <h2 className="font-display text-2xl text-[#F6EEDC] mt-2 mb-0">{loc.name}</h2>
                <div className="mt-4 flex flex-col gap-2.5 font-sans-ui text-xs text-[#F6EEDC]/75">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#E3B23C] shrink-0 mt-0.5" />
                    <span>
                      {loc.address}, {loc.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-[#E3B23C] shrink-0" />
                    <span>{loc.hours}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#E3B23C] shrink-0" />
                    <span className="tabular-nums">{loc.phone}</span>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-[rgba(246,238,220,0.08)] font-sans-ui text-xs text-[#F6EEDC]/55">
                {loc.seating}
              </div>
            </article>
          ))}
        </section>

        {/* Formulário de Eventos / Catering */}
        <section className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start bg-[#18140E] border border-[rgba(246,238,220,0.12)] rounded-2xl p-8 md:p-10">
          <div className="lg:col-span-5">
            <p className="font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase text-[#E3B23C] m-0">
              Eventos Privados
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#F6EEDC] mt-2 mb-0">
              Leve Nossa Chapa ao Seu Evento
            </h2>
            <p className="font-display text-base text-[#F6EEDC]/75 mt-4 leading-relaxed">
              Atendemos almoços corporativos, festas de encerramento de agências e eventos
              particulares a partir de 10 convidados, com caixas térmicas ou operação ao vivo.
            </p>
          </div>

          <div className="lg:col-span-7">
            {submittedRef ? (
              <div className="p-6 rounded-xl bg-[#110E09] border border-[#E3B23C]/50">
                <div className="flex items-center gap-2.5 text-[#E3B23C] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Solicitação Registrada · Ref #{submittedRef}</span>
                </div>
                <p className="font-display text-xl text-[#F6EEDC] mt-2 mb-0">
                  Nossa coordenação de eventos responderá em até 4 horas úteis.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="mt-4 px-5 py-2 rounded-full border border-[#E3B23C] text-[#E3B23C] font-sans-ui text-xs font-semibold tracking-[0.12em] uppercase bg-transparent cursor-pointer"
                >
                  Enviar Outra Solicitação
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cat-name" className="block font-sans-ui text-xs uppercase tracking-[0.12em] text-[#F6EEDC]/75 mb-1.5">
                    Nome Completo
                  </label>
                  <input
                    id="cat-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] font-sans-ui text-sm focus:outline-none focus:border-[#E3B23C]"
                  />
                  {errors.name && <p className="text-[#E3B23C] text-xs mt-1 mb-0">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="cat-email" className="block font-sans-ui text-xs uppercase tracking-[0.12em] text-[#F6EEDC]/75 mb-1.5">
                    E-mail
                  </label>
                  <input
                    id="cat-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] font-sans-ui text-sm focus:outline-none focus:border-[#E3B23C]"
                  />
                  {errors.email && <p className="text-[#E3B23C] text-xs mt-1 mb-0">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="cat-guests" className="block font-sans-ui text-xs uppercase tracking-[0.12em] text-[#F6EEDC]/75 mb-1.5">
                    Convidados Estimados
                  </label>
                  <input
                    id="cat-guests"
                    type="number"
                    min={10}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] font-sans-ui text-sm tabular-nums focus:outline-none focus:border-[#E3B23C]"
                  />
                  {errors.guests && <p className="text-[#E3B23C] text-xs mt-1 mb-0">{errors.guests}</p>}
                </div>

                <div>
                  <label htmlFor="cat-date" className="block font-sans-ui text-xs uppercase tracking-[0.12em] text-[#F6EEDC]/75 mb-1.5">
                    Data do Evento
                  </label>
                  <input
                    id="cat-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] font-sans-ui text-sm focus:outline-none focus:border-[#E3B23C]"
                  />
                  {errors.eventDate && <p className="text-[#E3B23C] text-xs mt-1 mb-0">{errors.eventDate}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="cat-msg" className="block font-sans-ui text-xs uppercase tracking-[0.12em] text-[#F6EEDC]/75 mb-1.5">
                    Detalhes do Cardápio
                  </label>
                  <textarea
                    id="cat-msg"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Mix de burgers desejado, restrições alimentares, local..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] font-sans-ui text-sm focus:outline-none focus:border-[#E3B23C]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="px-7 py-3 rounded-full bg-[#E3B23C] text-[#17130F] hover:bg-[#f0c252] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase border-0 cursor-pointer transition-colors"
                  >
                    Enviar Solicitação
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
