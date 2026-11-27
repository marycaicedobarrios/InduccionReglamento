import { useState } from 'react';
import { LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import type { AppSection, UserRole } from '../types';
import { SenaLogo } from './SenaLogo';

interface NavbarProps {
  role: UserRole;
  roleSummary: string;
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  onLogout: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const APPRENTICE_NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'inicio', label: 'Mi Ruta' },
  { id: 'identidad', label: 'Identidad' },
  { id: 'reglamento', label: 'Reglamento' },
  { id: 'evaluacion', label: 'Evaluación' },
  { id: 'sala-viva', label: 'Sala en Vivo' },
];

const INSTRUCTOR_NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'instructor', label: 'Panel Instructor' },
  { id: 'sala-viva', label: 'Sala en Vivo' },
  { id: 'identidad', label: 'Identidad' },
  { id: 'reglamento', label: 'Reglamento' },
];

export function Navbar({
  role,
  roleSummary,
  activeSection,
  onNavigate,
  onLogout,
  isDark,
  onToggleTheme,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = role === 'instructor' ? INSTRUCTOR_NAV_ITEMS : APPRENTICE_NAV_ITEMS;
  const homeSection: AppSection = role === 'instructor' ? 'instructor' : 'inicio';

  const handleSelect = (section: AppSection) => {
    onNavigate(section);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0E1A24]/95 backdrop-blur-sm border-b border-[#E2E7E4] dark:border-[#1E3142]">
      <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Title with Official SENA Logo */}
        <button
          type="button"
          onClick={() => handleSelect(homeSection)}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0B2538] dark:text-[#F1F5F9] hover:text-[#287A00] dark:hover:text-[#6EE748] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#39A900]"
        >
          <SenaLogo className="w-8 h-8 shrink-0" decorative />
          <span>Inducción SENA</span>
        </button>

        {/* Zone 2: Role-specific concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Navegación principal">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#39A900] ${
                  isActive
                    ? 'text-[#0B2538] dark:text-white font-semibold'
                    : 'text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#39A900] dark:bg-[#4ADE80]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Top-right role action, theme toggle & exit */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('sala-viva')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39A900]"
          >
            Sala en Vivo
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-pressed={isDark}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#172838] hover:bg-[#E5ECE8] dark:hover:bg-[#20364A] border border-[#E2E7E4] dark:border-[#284056] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39A900]"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-[#0B2538]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onLogout}
            title={roleSummary}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#172838] hover:bg-[#E5ECE8] dark:hover:bg-[#20364A] border border-[#E2E7E4] dark:border-[#284056] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Salir</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#0B2538] dark:text-[#F1F5F9] hover:bg-[#EEF2F0] dark:hover:bg-[#172838] cursor-pointer"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E7E4] dark:border-[#1E3142] bg-white dark:bg-[#0E1A24] px-6 py-4 space-y-2">
          <p className="text-xs font-medium text-[#4B5D6B] dark:text-[#94A8B8] pb-2 border-b border-[#E2E7E4] dark:border-[#1E3142]">
            {roleSummary}
          </p>
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                  isActive
                    ? 'bg-[#EEF5EA] dark:bg-[#15311E] text-[#1E5C00] dark:text-[#6EE748] font-semibold'
                    : 'text-[#334654] dark:text-[#CBD5E1] hover:bg-[#F7F8F7] dark:hover:bg-[#152636]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleSelect('sala-viva')}
            className="w-full mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] rounded-lg cursor-pointer"
          >
            Sala en Vivo
          </button>
        </div>
      )}
    </header>
  );
}
