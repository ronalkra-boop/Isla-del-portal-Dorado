import { useState, type MouseEvent } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async (e: MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  const label = isInstallable
    ? compact
      ? 'Instalar App'
      : 'Instalar en celular'
    : isIOS
      ? 'Instalar en iPhone'
      : compact
        ? 'Instalar App'
        : 'Instalar en celular';

  return (
    <>
      <button
        type="button"
        data-testid="pwa-install-btn"
        onClick={handleClick}
        className={`pointer-events-auto flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#ffe28a]/85 bg-[#1b3a4b]/95 font-display font-bold text-amber-50 shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#245068] ${
          compact ? 'w-full px-4 py-2.5 text-sm' : 'px-4 py-2.5 text-xs sm:text-sm'
        }`}
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0 text-[#ffd85e]"
        >
          <path
            d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>{label}</span>
      </button>

      {showGuide && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#091620]/75 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Cómo instalar en tu celular"
            className="w-full max-w-sm rounded-2xl border-2 border-[#ffe28a] bg-[#2a1a0d] p-5 text-left shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
          >
            <h3 className="font-display text-lg font-bold text-amber-50">
              Instalar Isla del Portal Dorado
            </h3>
            {isIOS ? (
              <ol className="mt-3 space-y-2 text-sm text-amber-100/90">
                <li>
                  1. Abre este enlace directamente en <strong>Safari</strong> en tu iPhone o iPad.
                </li>
                <li>
                  2. Toca el botón <strong>Compartir</strong> en la barra inferior.
                </li>
                <li>
                  3. Desliza y elige <strong>Agregar a pantalla de inicio</strong>.
                </li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2 text-sm text-amber-100/90">
                <li>
                  1. Abre el enlace compartido del juego directamente en <strong>Google Chrome</strong> en tu celular Android.
                </li>
                <li>
                  2. Toca el menú de <strong>tres puntos (⋮)</strong> arriba a la derecha.
                </li>
                <li>
                  3. Elige <strong>Instalar aplicación</strong> o <strong>Agregar a pantalla principal</strong> para jugarlo a pantalla completa como app.
                </li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full cursor-pointer rounded-xl border border-[#ffe28a] bg-[#d97b18] py-2.5 font-display text-sm font-bold text-amber-50 hover:bg-[#e58822]"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="pointer-events-none fixed top-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-amber-300/70 bg-[#2a1a0d]/95 px-3.5 py-1.5 text-xs font-semibold text-amber-100 shadow-lg"
    >
      <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" />
      <span>Modo sin conexión — Jugando con datos guardados</span>
    </div>
  );
}
