"use client"

import { BarChart3, User, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Cargo } from "@/lib/mock-data"
import { useState } from "react"

const cargos: Cargo[] = ["Presidente", "Governador", "Senador/Deputado", "Prefeito"]

interface DashboardHeaderProps {
  cargoAtivo: Cargo
  onCargoChange: (cargo: Cargo) => void
}

export function DashboardHeader({ cargoAtivo, onCargoChange }: DashboardHeaderProps) {
  const [menuAberto, setMenuAberto] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 lg:px-6">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-950">
            <BarChart3 className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-blue-950">
            Eleitometro
          </span>
        </div>

        {/* Navigation - Desktop */}
        <nav className="hidden items-center gap-1 md:flex" role="navigation" aria-label="Navegacao por cargo">
          {cargos.map((cargo) => (
            <button
              key={cargo}
              onClick={() => onCargoChange(cargo)}
              className={cn(
                "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                cargoAtivo === cargo
                  ? "bg-blue-950 text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              {cargo}
            </button>
          ))}
        </nav>

        {/* Profile + Mobile Menu */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="hidden gap-2 border-slate-200 text-slate-700 md:flex"
          >
            <User className="h-4 w-4" />
            <span>Entrar</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-700 md:hidden"
            onClick={() => setMenuAberto(!menuAberto)}
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
          >
            {menuAberto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Navigation - Mobile */}
      {menuAberto && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 md:hidden">
          <nav className="flex flex-col gap-1" role="navigation" aria-label="Navegacao por cargo mobile">
            {cargos.map((cargo) => (
              <button
                key={cargo}
                onClick={() => {
                  onCargoChange(cargo)
                  setMenuAberto(false)
                }}
                className={cn(
                  "rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors",
                  cargoAtivo === cargo
                    ? "bg-blue-950 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                {cargo}
              </button>
            ))}
            <div className="mt-2 border-t border-slate-100 pt-2">
              <Button variant="outline" size="sm" className="w-full gap-2 border-slate-200 text-slate-700">
                <User className="h-4 w-4" />
                <span>Entrar</span>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
