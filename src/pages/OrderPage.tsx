import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  KITCHEN_LOCATIONS,
  validateCheckoutForm,
  formatBRL,
} from '../utils/catalogLogic';
import type { OrderRecord } from '../types';
import { Footer } from '../components/Footer';

const PICKUP_WINDOWS = [
  'Agora (10–15 min)',
  'Em 30 minutos',
  'Em 45 minutos',
  'Hoje 19h30',
];

const PATTY_LABEL_MAP: Record<string, string> = {
  Single: 'Simples',
  Double: 'Duplo',
  Triple: 'Triplo',
};

export function OrderPage() {
  const {
    cart,
    cartSummary,
    fulfillment,
    setFulfillment,
    promoCode,
    setPromoCode,
    updateCartQty,
    removeFromCart,
    clearCart,
    saveOrder,
    orders,
    navigate,
  } = useStore();

  const [kitchenId, setKitchenId] = useState(KITCHEN_LOCATIONS[0].id);
  const [pickupWindow, setPickupWindow] = useState(PICKUP_WINDOWS[0]);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [promoInput, setPromoInput] = useState(promoCode);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const selectedKitchen =
    KITCHEN_LOCATIONS.find((k) => k.id === kitchenId) ?? KITCHEN_LOCATIONS[0];

  const handleApplyPromo = () => {
    setPromoCode(promoInput.trim().toUpperCase());
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const errs = validateCheckoutForm({
      customerName,
      customerEmail,
      customerPhone,
      fulfillment,
      deliveryAddress,
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs as Record<string, string>);
      return;
    }

    setErrors({});
    const newOrder: OrderRecord = {
      orderNumber: `EB-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      fulfillment,
      kitchenName: selectedKitchen.name,
      pickupWindow,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: fulfillment === 'delivery' ? deliveryAddress.trim() : undefined,
      items: [...cart],
      subtotal: cartSummary.subtotal,
      discount: cartSummary.discount,
      tax: cartSummary.tax,
      deliveryFee: cartSummary.deliveryFee,
      total: cartSummary.total,
    };

    saveOrder(newOrder);
    clearCart();
    setConfirmedOrder(newOrder);
  };

  return (
    <div className="min-h-screen bg-[#110E09] text-[#F6EEDC] pt-24">
      <main className="max-w-[1320px] mx-auto px-6 md:px-12 pb-20">
        <div className="pb-10 border-b border-[rgba(246,238,220,0.12)]">
          <p className="font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase text-[#E3B23C] m-0">
            Checkout Expresso da Cozinha
          </p>
          <h1 className="font-display text-4xl sm:text-5xl uppercase tracking-tight text-[#F6EEDC] mt-3 mb-0 headline-stroke">
            Pedir &amp; Retirar
          </h1>
        </div>

        {confirmedOrder ? (
          <section
            data-testid="order-confirmation"
            className="mt-10 max-w-2xl mx-auto p-8 rounded-2xl bg-[#18140E] border border-[#E3B23C]/50"
          >
            <div className="flex items-center gap-2.5 text-[#E3B23C] font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase">
              <CheckCircle2 className="w-5 h-5" />
              <span>Pedido #{confirmedOrder.orderNumber} Confirmado</span>
            </div>
            <h2 className="font-display text-3xl text-[#F6EEDC] mt-3 mb-0">
              Prensado &amp; Na Chapa Agora Mesmo
            </h2>
            <p className="font-sans-ui text-sm text-[#F6EEDC]/75 mt-2">
              {confirmedOrder.fulfillment === 'pickup'
                ? `Retirada na unidade ${confirmedOrder.kitchenName} (${confirmedOrder.pickupWindow})`
                : `Entrega em ${confirmedOrder.deliveryAddress} (${confirmedOrder.pickupWindow})`}
            </p>

            <div className="mt-6 pt-6 border-t border-[rgba(246,238,220,0.12)] flex flex-col gap-3">
              {confirmedOrder.items.map((item) => (
                <div
                  key={item.cartKey}
                  className="flex items-center justify-between text-sm font-sans-ui"
                >
                  <span className="text-[#F6EEDC]">
                    {item.quantity}x {item.name}
                  </span>
                  <span className="text-[#F6EEDC]/80 tabular-nums">
                    {formatBRL(item.basePrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-[rgba(246,238,220,0.12)] flex items-center justify-between font-display text-2xl text-[#E3B23C] tabular-nums">
              <span>Total Pago</span>
              <span>{formatBRL(confirmedOrder.total)}</span>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  navigate('/burgers');
                }}
                className="px-6 py-3 rounded-full bg-[#E3B23C] text-[#17130F] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase border-0 cursor-pointer"
              >
                Pedir Mais
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-6 py-3 rounded-full border border-[rgba(246,238,220,0.22)] text-[#F6EEDC] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase bg-transparent cursor-pointer"
              >
                Voltar à Experiência Inicial
              </button>
            </div>
          </section>
        ) : cart.length === 0 ? (
          <section className="py-20 text-center">
            <h2 className="font-display text-3xl text-[#F6EEDC] mb-3">Sua sacola está vazia</h2>
            <p className="font-display text-base text-[#F6EEDC]/70 max-w-md mx-auto mb-8">
              Escolha entre nossos seis smash burgers autorais, fritas com alecrim ou shakes
              artesanais para iniciar seu pedido.
            </p>
            <button
              type="button"
              onClick={() => navigate('/burgers')}
              className="px-7 py-3.5 rounded-full bg-[#E3B23C] text-[#17130F] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase border-0 cursor-pointer inline-flex items-center gap-2"
            >
              <span>Explorar Burgers</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {orders.length > 0 && (
              <div className="mt-14 max-w-xl mx-auto text-left p-6 rounded-2xl bg-[#18140E] border border-[rgba(246,238,220,0.12)]">
                <h3 className="font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase text-[#E3B23C] m-0">
                  Histórico de Pedidos Recentes
                </h3>
                <ul className="list-none p-0 m-0 mt-4 flex flex-col gap-3">
                  {orders.slice(0, 3).map((ord) => (
                    <li
                      key={ord.orderNumber}
                      className="flex items-center justify-between text-sm font-sans-ui pb-3 border-b border-[rgba(246,238,220,0.08)] last:border-0 last:pb-0"
                    >
                      <span>
                        #{ord.orderNumber} · {ord.kitchenName}
                      </span>
                      <span className="text-[#E3B23C] tabular-nums">
                        {formatBRL(ord.total)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Esquerda: Formulário de Entrega e Dados */}
            <form onSubmit={handleCheckout} noValidate className="lg:col-span-7 flex flex-col gap-8">
              <div className="p-7 rounded-2xl bg-[#18140E] border border-[rgba(246,238,220,0.12)]">
                <h2 className="font-display text-2xl text-[#F6EEDC] m-0 mb-5">
                  1. Modalidade &amp; Cozinha
                </h2>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  {(['pickup', 'delivery'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setFulfillment(mode)}
                      className={`py-3 px-4 rounded-xl font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase border cursor-pointer transition-colors ${
                        fulfillment === mode
                          ? 'bg-[#E3B23C] text-[#17130F] border-[#E3B23C]'
                          : 'bg-[#110E09] text-[#F6EEDC]/75 border-[rgba(246,238,220,0.16)]'
                      }`}
                    >
                      {mode === 'pickup' ? 'Retirada no Balcão' : 'Entrega Local'}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ord-kitchen" className="block font-sans-ui text-xs uppercase tracking-[0.12em] text-[#F6EEDC]/75 mb-1.5">
                      Unidade da Cozinha
                    </label>
                    <select
                      id="ord-kitchen"
                      value={kitchenId}
                      onChange={(e) => setKitchenId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] font-sans-ui text-sm focus:outline-none focus:border-[#E3B23C]"
                    >
                      {KITCHEN_LOCATIONS.map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ord-window" className="block font-sans-ui text-xs uppercase tracking-[0.12em] text-[#F6EEDC]/75 mb-1.5">
                      Horário Previsto
                    </label>
                    <select
                      id="ord-window"
                      value={pickupWindow}
                      onChange={(e) => setPickupWindow(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] font-sans-ui text-sm focus:outline-none focus:border-[#E3B23C]"
                    >
                      {PICKUP_WINDOWS.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-7 rounded-2xl bg-[#18140E] border border-[rgba(246,238,220,0.12)]">
                <h2 className="font-display text-2xl text-[#F6EEDC] m-0 mb-5">
                  2. Dados do Cliente
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="ord-name" className="block font-sans-ui text-xs uppercase tracking-[0.12em] text-[#F6EEDC]/75 mb-1.5">
                      Nome Completo
                    </label>
                    <input
                      id="ord-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Roberto Oliveira"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] font-sans-ui text-sm focus:outline-none focus:border-[#E3B23C]"
                    />
                    {errors.customerName && (
                      <p className="text-[#E3B23C] text-xs mt-1 mb-0">{errors.customerName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="ord-email" className="block font-sans-ui text-xs uppercase tracking-[0.12em] text-[#F6EEDC]/75 mb-1.5">
                      E-mail
                    </label>
                    <input
                      id="ord-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="roberto@iagencia.studio"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] font-sans-ui text-sm focus:outline-none focus:border-[#E3B23C]"
                    />
                    {errors.customerEmail && (
                      <p className="text-[#E3B23C] text-xs mt-1 mb-0">{errors.customerEmail}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="ord-phone" className="block font-sans-ui text-xs uppercase tracking-[0.12em] text-[#F6EEDC]/75 mb-1.5">
                      Telefone / WhatsApp
                    </label>
                    <input
                      id="ord-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="(11) 99999-0199"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] font-sans-ui text-sm focus:outline-none focus:border-[#E3B23C]"
                    />
                    {errors.customerPhone && (
                      <p className="text-[#E3B23C] text-xs mt-1 mb-0">{errors.customerPhone}</p>
                    )}
                  </div>

                  {fulfillment === 'delivery' && (
                    <div className="sm:col-span-2">
                      <label htmlFor="ord-address" className="block font-sans-ui text-xs uppercase tracking-[0.12em] text-[#F6EEDC]/75 mb-1.5">
                        Endereço de Entrega
                      </label>
                      <input
                        id="ord-address"
                        type="text"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Rua Haddock Lobo, 1420 - Apto 4B"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] font-sans-ui text-sm focus:outline-none focus:border-[#E3B23C]"
                      />
                      {errors.deliveryAddress && (
                        <p className="text-[#E3B23C] text-xs mt-1 mb-0">{errors.deliveryAddress}</p>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="mt-7 w-full py-3.5 px-6 rounded-full bg-[#E3B23C] text-[#17130F] hover:bg-[#f0c252] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase border-0 cursor-pointer transition-colors tabular-nums"
                >
                  Finalizar Pedido · {formatBRL(cartSummary.total)}
                </button>
              </div>
            </form>

            {/* Direita: Resumo da Comanda */}
            <aside className="lg:col-span-5 p-7 rounded-2xl bg-[#18140E] border border-[rgba(246,238,220,0.12)] lg:sticky lg:top-24">
              <h2 className="font-display text-2xl text-[#F6EEDC] m-0 pb-4 border-b border-[rgba(246,238,220,0.1)]">
                Resumo da Comanda
              </h2>

              <ul className="list-none p-0 m-0 divide-y divide-[rgba(246,238,220,0.08)]">
                {cart.map((item) => (
                  <li key={item.cartKey} className="py-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-display text-lg text-[#F6EEDC]">{item.name}</div>
                      <div className="font-sans-ui text-xs text-[#F6EEDC]/55">
                        {[
                          item.pattyCount ? PATTY_LABEL_MAP[item.pattyCount] ?? item.pattyCount : undefined,
                          item.sizeLabel,
                          ...item.addons.map((a) => a.name),
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Montagem da Casa'}
                      </div>
                      <div className="mt-2 inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartKey, -1)}
                          aria-label={`Diminuir ${item.name}`}
                          className="w-7 h-7 rounded-full border border-[rgba(246,238,220,0.2)] text-[#F6EEDC] bg-transparent cursor-pointer flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-sans-ui text-xs tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartKey, 1)}
                          aria-label={`Aumentar ${item.name}`}
                          className="w-7 h-7 rounded-full border border-[rgba(246,238,220,0.2)] text-[#F6EEDC] bg-transparent cursor-pointer flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartKey)}
                          aria-label={`Remover ${item.name}`}
                          className="ml-1 text-[#F6EEDC]/45 hover:text-[#E3B23C] bg-transparent border-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <span className="font-sans-ui text-sm font-semibold text-[#E3B23C] tabular-nums shrink-0">
                      {formatBRL(item.basePrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Cupom promocional */}
              <div className="pt-4 mt-2 border-t border-[rgba(246,238,220,0.1)] flex gap-2">
                <label htmlFor="promo-input" className="sr-only">
                  Cupom Promocional
                </label>
                <input
                  id="promo-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Cupom (tente EMBER10)"
                  className="flex-1 px-3 py-2 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] font-sans-ui text-xs uppercase focus:outline-none focus:border-[#E3B23C]"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-4 py-2 rounded-lg border border-[#E3B23C] text-[#E3B23C] font-sans-ui text-xs font-semibold uppercase bg-transparent cursor-pointer hover:bg-[#E3B23C] hover:text-[#17130F] transition-colors"
                >
                  Aplicar
                </button>
              </div>

              <dl className="mt-5 pt-4 border-t border-[rgba(246,238,220,0.1)] flex flex-col gap-2 font-sans-ui text-xs">
                <div className="flex justify-between text-[#F6EEDC]/75">
                  <dt>Subtotal</dt>
                  <dd className="m-0 tabular-nums">{formatBRL(cartSummary.subtotal)}</dd>
                </div>
                {cartSummary.discount > 0 && (
                  <div className="flex justify-between text-[#E3B23C]">
                    <dt>Desconto (EMBER10)</dt>
                    <dd className="m-0 tabular-nums">-{formatBRL(cartSummary.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-[#F6EEDC]/75">
                  <dt>Taxa de Serviço (5%)</dt>
                  <dd className="m-0 tabular-nums">{formatBRL(cartSummary.tax)}</dd>
                </div>
                {fulfillment === 'delivery' && (
                  <div className="flex justify-between text-[#F6EEDC]/75">
                    <dt>Taxa de Entrega</dt>
                    <dd className="m-0 tabular-nums">
                      {cartSummary.deliveryFee === 0
                        ? 'Grátis'
                        : formatBRL(cartSummary.deliveryFee)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between pt-3 mt-1 border-t border-[rgba(246,238,220,0.12)] font-display text-2xl text-[#F6EEDC]">
                  <dt>Total</dt>
                  <dd className="m-0 tabular-nums text-[#E3B23C]">
                    {formatBRL(cartSummary.total)}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
