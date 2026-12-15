import React from 'react';
import { useStore } from '../context/StoreContext';

const FLAME_PATH =
  'M6 0c1 3 5 5 5 9.5A5 5 0 0 1 1 9.5C1 7 3 6 3 3.5 4.5 5 4.8 6 5 7 6 5 6.5 3 6 0z';

function FlameSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 16"
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        width: '0.32em',
        height: '0.42em',
        top: '-0.36em',
        fill: 'var(--mus)',
        pointerEvents: 'none',
      }}
    >
      <path d={FLAME_PATH} />
    </svg>
  );
}

export function Navbar() {
  const {
    path,
    navigate,
    cartSummary,
    setNavDrawerOpen,
    setCartDrawerOpen,
    setSearchModalOpen,
    setConciergeOpen,
  } = useStore();

  const isHome = path === '/';

  const handleNavClick = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    navigate(target);
  };

  return (
    <>
      <header
        id="nav"
        className={`fixed top-0 left-0 right-0 z-20 flex items-center select-none ${
          isHome
            ? 'bg-transparent'
            : 'bg-[#110E09]/95 border-b border-[rgba(246,238,220,0.12)]'
        }`}
        style={{
          height: 'calc(64 * var(--u))',
          padding: '0 calc(28 * var(--u))',
        }}
      >
        {/* Ícone do menu */}
        <button
          type="button"
          onClick={() => setNavDrawerOpen(true)}
          aria-label="Abrir menu de navegação"
          className="flex flex-col justify-between shrink-0 cursor-pointer bg-transparent border-0 p-0 max-[820px]:w-[24px] max-[820px]:h-[16px]"
          style={{
            width: 'calc(30 * var(--u))',
            height: 'calc(20 * var(--u))',
          }}
        >
          <span className="block w-full h-[2px] rounded-[1px] bg-[var(--ink)]" />
          <span className="block w-full h-[2px] rounded-[1px] bg-[var(--ink)]" />
          <span className="block w-full h-[2px] rounded-[1px] bg-[var(--ink)]" />
        </button>

        {/* Marca menor (oculta em <= 820px) */}
        <a
          href="/"
          onClick={(e) => handleNavClick(e, '/')}
          className="hidden min-[821px]:inline-block font-display text-[var(--ink)] no-underline whitespace-nowrap shrink-0 relative"
          style={{
            fontSize: 'calc(25 * var(--u))',
            letterSpacing: '0.01em',
            marginLeft: 'calc(30 * var(--u))',
          }}
        >
          EMBER{' '}
          <span className="relative inline-block">
            &amp;
            <FlameSvg className="left-[0.05em]" />
          </span>{' '}
          BUN
        </a>

        {/* Logotipo central */}
        <a
          href="/"
          onClick={(e) => handleNavClick(e, '/')}
          className="font-display text-[var(--ink)] no-underline uppercase whitespace-nowrap headline-stroke absolute left-1/2 -translate-x-1/2 -translate-y-1/2 max-[820px]:!left-[47%] max-[820px]:!top-[32px] max-[820px]:!text-[clamp(19px,5.2vw,26px)]"
          style={{
            top: 'calc(37 * var(--u))',
            fontSize: 'calc(42.5 * var(--u))',
            letterSpacing: '0.02em',
            lineHeight: 1,
          }}
        >
          EMB
          <span className="relative inline-block">
            E
            <FlameSvg className="-left-[0.12em]" />
          </span>
          R{' '}
          <span className="relative inline-block">
            &amp;
            <FlameSvg className="-left-[0.05em]" />
          </span>{' '}
          BUN
        </a>

        {/* Links principais */}
        <nav
          aria-label="Navegação principal"
          className="hidden min-[821px]:flex items-center ml-auto"
          style={{ gap: 'calc(35 * var(--u))' }}
        >
          {[
            { label: 'BURGERS', to: '/burgers' },
            { label: 'PORÇÕES', to: '/sides' },
            { label: 'BEBIDAS', to: '/drinks' },
          ].map((link) => {
            const active = path.startsWith(link.to);
            return (
              <a
                key={link.to}
                href={link.to}
                onClick={(e) => handleNavClick(e, link.to)}
                className={`font-sans-ui font-semibold uppercase no-underline whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[var(--mus)]'
                    : 'text-[var(--ink)] hover:text-[var(--mus)]'
                }`}
                style={{
                  fontSize: 'calc(13.5 * var(--u))',
                  letterSpacing: '0.14em',
                }}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Botão Peça Agora */}
        <button
          type="button"
          onClick={() => {
            if (cartSummary.itemCount > 0) {
              setCartDrawerOpen(true);
            } else {
              navigate('/order');
            }
          }}
          className="font-sans-ui font-semibold uppercase rounded-full border-[1.5px] border-[var(--mus)] text-[var(--mus)] bg-transparent hover:bg-[var(--mus)] hover:text-[var(--dark-on-mus)] transition-colors cursor-pointer whitespace-nowrap shrink-0 min-[821px]:ml-[calc(28*var(--u))] max-[820px]:ml-auto max-[820px]:!h-[30px] max-[820px]:!px-[11px] max-[820px]:!text-[9.5px] max-[820px]:tracking-[0.12em]"
          style={{
            height: 'calc(40 * var(--u))',
            padding: '0 calc(20 * var(--u))',
            fontSize: 'calc(13 * var(--u))',
            letterSpacing: '0.14em',
          }}
        >
          {cartSummary.itemCount > 0 ? `SACOLA (${cartSummary.itemCount})` : 'PEÇA AGORA'}
        </button>

        {/* Ícone de busca (oculto em <= 820px) */}
        <button
          type="button"
          onClick={() => setSearchModalOpen(true)}
          aria-label="Buscar no cardápio"
          className="hidden min-[821px]:inline-flex items-center justify-center bg-transparent border-0 p-0 cursor-pointer text-[var(--ink)] hover:text-[var(--mus)] transition-colors shrink-0"
          style={{
            width: 'calc(26 * var(--u))',
            height: 'calc(26 * var(--u))',
            marginLeft: 'calc(24 * var(--u))',
          }}
        >
          <svg
            viewBox="0 0 26 26"
            className="w-full h-full"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="7" />
            <line x1="16" y1="16" x2="22" y2="22" />
          </svg>
        </button>
      </header>

      {/* Botão fixo de atendimento da cozinha */}
      <button
        id="chat"
        type="button"
        onClick={() => setConciergeOpen(true)}
        aria-label="Abrir atendimento e horários da cozinha"
        className="fixed z-[21] rounded-full bg-[var(--mus)] text-[var(--dark-on-mus)] border-0 flex items-center justify-center cursor-pointer shadow-lg hover:scale-105 transition-transform max-[820px]:!w-[52px] max-[820px]:!h-[52px] max-[820px]:!right-[16px] max-[820px]:!bottom-[16px]"
        style={{
          width: 'calc(72 * var(--u))',
          height: 'calc(72 * var(--u))',
          right: 'calc(26 * var(--u))',
          bottom: 'calc(50vh - 392 * var(--u))',
        }}
      >
        <svg
          viewBox="0 0 24 24"
          className="w-[44%] h-[44%]"
          fill="none"
          stroke="#17130F"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 5.5h16v10.5H10l-4.5 3.5V16H4z" />
        </svg>
      </button>
    </>
  );
}
