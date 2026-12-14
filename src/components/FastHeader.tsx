import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  Menu,
  X,
  Wrench,
  Route,
  Tag,
  HelpCircle,
  MessageCircle,
  Building2,
  Home,
  MonitorSmartphone,
  Info,
  Users,
  BookOpen,
  Search,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import { brandConfig } from "@/lib/config";
import { MegaMenu, type MegaGrupo } from "@/components/MegaMenu";
import { EditorialFunnelButton } from "@/components/EditorialFunnelButton";

type NavItem = { label: string; href: string; icon: LucideIcon };

// Navegação enxuta — foco em informática/PC/notebook/empresarial.
const primaryNav: NavItem[] = [
  { label: "Guias", href: "/blog", icon: BookOpen },
  { label: "Problemas", href: "/problemas", icon: HelpCircle },
  { label: "Serviços", href: "/servicos", icon: Wrench },
  { label: "Empresas", href: "/empresas", icon: Building2 },
  { label: "Como funciona", href: "/como-funciona", icon: Route },
  { label: "Preços", href: "/precos-e-politicas", icon: Tag },
  { label: "FAQ", href: "/faq", icon: HelpCircle },
  { label: "Contato", href: "/contato", icon: MessageCircle },
];

// Itens extras do menu mobile (mantém acesso, sem poluir o header).
const mobileExtra: NavItem[] = [
  {
    label: "Atendimento a domicílio",
    href: "/atendimento-domicilio",
    icon: Home,
  },
  {
    label: "Atendimento remoto",
    href: "/atendimento-remoto",
    icon: MonitorSmartphone,
  },
  { label: "Profissionais parceiros", href: "/profissionais", icon: Users },
  {
    label: "Valorização do trabalho técnico",
    href: "/valorizacao-do-trabalho-tecnico",
    icon: Info,
  },
  { label: "Sobre", href: "/sobre", icon: Info },
];

// Mega-menu contextual: entra pelo problema, pelo equipamento ou pelo perfil.
const megaGrupos: MegaGrupo[] = [
  {
    id: "guias",
    label: "Guias",
    icon: BookOpen,
    colunas: [
      {
        titulo: "Comece por assunto",
        links: [
          {
            label: "Windows e desempenho",
            href: "/problemas/windows-nao-inicia",
            hint: "Inicialização, lentidão e atualização",
          },
          {
            label: "Segurança e arquivos",
            href: "/blog/backup-como-proteger-seus-arquivos",
            hint: "Backup, vírus e privacidade",
          },
          {
            label: "Notebook e hardware",
            href: "/blog/notebook-superaquecendo-o-que-fazer",
            hint: "Aquecimento, SSD e memória",
          },
        ],
      },
      {
        titulo: "Aprenda no seu ritmo",
        links: [
          { label: "Informática básica", href: "/blog/informatica-basica" },
          {
            label: "Wi-Fi e rede em casa",
            href: "/blog/como-melhorar-sinal-wifi-em-casa",
          },
          {
            label: "Vereditos técnicos",
            href: "/blog#vereditos-tecnicos",
            hint: "O que não fazer por boato",
          },
          { label: "Ver todos os guias", href: "/blog" },
        ],
      },
    ],
    destaque: {
      titulo: "Primeiro, a explicação",
      texto:
        "Os guias mostram o que é seguro testar, o que evitar e quando vale parar para proteger dados ou equipamento.",
      cta: "Explorar o acervo",
      href: "/blog",
    },
  },
  {
    id: "problemas",
    label: "Meu problema",
    icon: Wrench,
    colunas: [
      {
        titulo: "Sintomas comuns",
        links: [
          {
            label: "Computador não liga",
            href: "/problemas/computador-nao-liga-curitiba",
          },
          {
            label: "Notebook desligando sozinho",
            href: "/problemas/notebook-desligando-sozinho-curitiba",
          },
          { label: "PC muito lento", href: "/problemas/computador-lento" },
          {
            label: "Travando e tela azul",
            href: "/problemas/computador-travando-curitiba",
          },
          {
            label: "Superaquecendo",
            href: "/problemas/pc-superaquecendo-curitiba",
          },
        ],
      },
      {
        titulo: "Serviços mais pedidos",
        links: [
          { label: "Formatação com backup", href: "/servicos/formatacao" },
          {
            label: "Limpeza e troca de pasta térmica",
            href: "/servicos/manutencao-de-computador",
          },
          {
            label: "Recuperação de dados",
            href: "/servicos/recuperacao-de-dados",
          },
          {
            label: "Upgrade de SSD e memória",
            href: "/servicos/upgrade-ssd-ram",
          },
          { label: "Ver todos os serviços", href: "/servicos" },
        ],
      },
      {
        titulo: "Por equipamento",
        links: [
          { label: "Notebook", href: "/equipamentos/notebook" },
          { label: "Desktop / PC", href: "/equipamentos/desktop" },
          { label: "Impressora", href: "/equipamentos/impressora" },
          { label: "Roteador e Wi-Fi", href: "/equipamentos/roteador" },
          { label: "Ver todos os equipamentos", href: "/equipamentos" },
        ],
      },
      {
        titulo: "Por procedimento",
        links: [
          { label: "Diagnóstico técnico", href: "/solucoes/diagnostico" },
          { label: "Formatação e reinstalação", href: "/solucoes/formatacao" },
          { label: "Troca por SSD", href: "/solucoes/ssd" },
          { label: "Backup", href: "/solucoes/backup" },
          {
            label: "Recuperação de dados",
            href: "/solucoes/recuperacao-de-dados",
          },
          { label: "Ver todas as soluções", href: "/solucoes" },
        ],
      },
    ],

    destaque: {
      titulo: "Não sabe nomear o defeito?",
      texto:
        "Descreva com suas palavras. A triagem identifica o cenário antes de qualquer preço.",
      cta: "Fazer triagem",
      href: "/#diagnostico-ia",
    },
  },
  {
    id: "empresas",
    label: "Empresas",
    icon: Building2,
    colunas: [
      {
        titulo: "Para o seu negócio",
        links: [
          { label: "Atendimento para empresas", href: "/empresas" },
          {
            label: "Suporte técnico empresarial",
            href: "/servicos/suporte-tecnico-empresarial",
          },
          {
            label: "Manutenção preventiva",
            href: "/servicos/manutencao-preventiva-empresas",
          },
          {
            label: "Backup para empresas",
            href: "/servicos/backup-para-empresas",
          },
        ],
      },
      {
        titulo: "Infraestrutura",
        links: [
          {
            label: "Empresa de TI em Curitiba",
            href: "/empresa-de-ti-curitiba",
          },
          { label: "Redes e cabeamento", href: "/servicos/redes-e-wifi" },
        ],
      },
      {
        titulo: "Segurança eletrônica",
        links: [
          {
            label: "Segurança eletrônica (OTI × PROJECTT)",
            href: "/seguranca-eletronica",
            hint: "Controle de acesso, visitantes, entregas e comunicação",
          },
        ],
      },
    ],
    destaque: {
      titulo: "Estação parada custa caro",
      texto:
        "Triagem empresarial com prioridade por impacto: máquina parada, rede instável ou backup.",
      cta: "Abrir chamado",
      href: "/empresas",
    },
  },
  {
    id: "profissionais",
    label: "Profissionais",
    icon: Users,
    colunas: [
      {
        titulo: "Rede de parceiros",
        links: [
          { label: "Encontrar profissional", href: "/profissionais" },
          {
            label: "Quero fazer parte da rede",
            href: "/profissionais/cadastro",
          },
          {
            label: "Valorização do trabalho técnico",
            href: "/valorizacao-do-trabalho-tecnico",
          },
        ],
      },
      {
        titulo: "Transparência",
        links: [
          { label: "Preços e políticas", href: "/precos-e-politicas" },
          { label: "Responsabilidade técnica", href: "/gestor-responsavel" },
          {
            label: "Quando não compensa consertar",
            href: "/quando-nao-compensa",
          },
          { label: "Como funciona o atendimento", href: "/como-funciona" },
        ],
      },
    ],
    destaque: {
      titulo: "Sem leilão de preço",
      texto:
        "A rede não coloca técnico para disputar quem cobra menos. Perfil próprio e contato direto.",
      cta: "Ver a rede",
      href: "/profissionais",
    },
  },
  { id: "precos", label: "Preços", icon: Tag, href: "/precos-e-politicas" },
  { id: "faq", label: "FAQ", icon: HelpCircle, href: "/faq" },
  { id: "contato", label: "Contato", icon: MessageCircle, href: "/contato" },
];

// Cinco entradas diretas; os destinos editoriais e institucionais continuam acessíveis.
const desktopGrupos: MegaGrupo[] = [
  {
    id: "servicos",
    label: "Serviços",
    icon: Wrench,
    colunas: [
      {
        titulo: "Assistência técnica",
        links: [
          { label: "Todos os serviços", href: "/servicos" },
          { label: "Formatação", href: "/servicos/formatacao" },
          {
            label: "Manutenção de notebook",
            href: "/servicos/manutencao-de-notebook",
          },
          {
            label: "Recuperação de dados",
            href: "/servicos/recuperacao-de-dados",
          },
          { label: "Redes e Wi-Fi", href: "/servicos/redes-e-wifi" },
        ],
      },
      {
        titulo: "Modalidades",
        links: [
          { label: "Atendimento remoto", href: "/atendimento-remoto" },
          { label: "Atendimento a domicílio", href: "/atendimento-domicilio" },
          { label: "Oferta Curitiba e RMC", href: "/oferta-suporte-curitiba" },
          { label: "Oferta em todo o Brasil", href: "/oferta-suporte-brasil" },
          { label: "Diagnóstico técnico", href: "/diagnostico-tecnico" },
        ],
      },
    ],
    destaque: {
      titulo: "Atendimento com triagem",
      texto:
        "Escolha o serviço ou descreva seu problema para iniciar pelo contexto certo.",
      cta: "Explorar serviços",
      href: "/servicos",
    },
  },
  ...megaGrupos
    .filter((g) => ["problemas", "empresas", "profissionais"].includes(g.id))
    .map((g) => (g.id === "problemas" ? { ...g, label: "Problemas" } : g)),
  {
    id: "explorar",
    label: "Explorar",
    icon: BookOpen,
    colunas: [
      {
        titulo: "Guias e aprendizado",
        links: [
          { label: "Todos os guias", href: "/blog" },
          ...megaGrupos[0].colunas!.flatMap((col) => col.links),
        ],
      },
      {
        titulo: "Informações",
        links: [
          { label: "Como funciona", href: "/como-funciona" },
          { label: "Preços e políticas", href: "/precos-e-politicas" },
          { label: "Perguntas frequentes", href: "/faq" },
          { label: "Sobre", href: "/sobre" },
          { label: "Contato", href: "/contato" },
        ],
      },
    ],
    destaque: megaGrupos[0].destaque,
  },
];

/** Compact disclosure navigation for the active Home only. Uses the same
 * canonical desktop groups rather than maintaining a second catalogue. */
function HomeMenuLinks({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="home-mobile-menu__links">
      {desktopGrupos.map((group) => {
        const Icon = group.id === "problemas" ? HelpCircle : group.icon;
        return (
          <details key={group.id} className="home-mobile-menu__group">
            <summary>
              {Icon && <Icon size={19} aria-hidden="true" />}
              <span>{group.label}</span>
              <ChevronDown
                size={16}
                aria-hidden="true"
                className="home-mobile-menu__chevron"
              />
            </summary>
            <div className="home-mobile-menu__subgroups">
              {group.id === "problemas" && (
                <a
                  href="/problemas"
                  onClick={onNavigate}
                  className="home-mobile-menu__overview"
                >
                  Todos os problemas
                </a>
              )}
              {group.colunas?.map((column) => {
                const links = column.links.filter(
                  (link, index, all) =>
                    all.findIndex((item) => item.href === link.href) === index,
                );
                return (
                  <div key={column.titulo}>
                    <p>{column.titulo}</p>
                    {links.map((link) => (
                      <a key={link.href} href={link.href} onClick={onNavigate}>
                        {link.label}
                      </a>
                    ))}
                  </div>
                );
              })}
            </div>
          </details>
        );
      })}
    </div>
  );
}

export const FastHeader = ({
  editorialContext,
  homeNavigation = false,
}: {
  editorialContext?: string;
  homeNavigation?: boolean;
} = {}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuReady, setMenuReady] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  // Quando o menu abre por teclado, focar o primeiro item.
  const focusFirstOnOpen = useRef(false);

  // Cabeçalho fixo, sem efeitos globais durante a renderização.

  // Fecha ao clicar fora ou pressionar Esc (devolvendo o foco ao botão).
  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuRef.current?.contains(document.activeElement)) {
        e.preventDefault();
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Close the disclosure when switching to desktop, for every public page.
  useEffect(() => {
    setMenuReady(true);
    if (typeof window.matchMedia !== "function") return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    closeOnDesktop();
    desktop.addEventListener?.("change", closeOnDesktop);
    return () => desktop.removeEventListener?.("change", closeOnDesktop);
  }, []);

  // Ao abrir por teclado, move o foco para o primeiro item do menu.
  useEffect(() => {
    if (menuOpen && focusFirstOnOpen.current) {
      focusFirstOnOpen.current = false;
      const first = listRef.current?.querySelector<HTMLElement>(
        homeNavigation ? "summary" : "a[href], summary",
      );
      first?.focus();
    }
  }, [menuOpen, homeNavigation]);

  const itemsEls = () =>
    Array.from(
      listRef.current?.querySelectorAll<HTMLElement>("a[href], summary") ?? [],
    ).filter((item) => item.getClientRects().length > 0);

  // Navegação por setas / Home / End dentro do menu.
  const onMenuKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = itemsEls();
    if (items.length === 0) return;
    const idx = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(idx + 1 + items.length) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const onButtonKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (
      (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") &&
      !menuOpen
    ) {
      e.preventDefault();
      focusFirstOnOpen.current = true;
      setMenuOpen(true);
    }
  };

  return (
    <header
      data-testid="site-header"
      className="fixed inset-x-0 top-0 h-[var(--site-header-height)] border-b border-border/80 bg-background/95 shadow-sm backdrop-blur-md"
      style={{ zIndex: "var(--z-header)" as unknown as number }}
    >
      <div className="container mx-auto flex h-full items-center justify-between gap-3">
        <a
          href="/"
          aria-label={`${brandConfig.brandName} — início`}
          className="min-w-0 flex-shrink-0"
        >
          <img
            alt={brandConfig.logoAlt}
            src={brandConfig.logoOnLight}
            srcSet={
              brandConfig.logoOnLight === "/logo-dark.webp"
                ? homeNavigation
                  ? "/logo-dark-home-270.webp 270w, /logo-dark-320.webp 320w, /logo-dark-500.webp 500w, /logo-dark.webp 712w"
                  : "/logo-dark-320.webp 320w, /logo-dark-500.webp 500w, /logo-dark.webp 712w"
                : undefined
            }
            sizes={
              brandConfig.logoOnLight === "/logo-dark.webp"
                ? homeNavigation
                  ? "135px"
                  : "(min-width: 768px) 250px, (min-width: 640px) 214px, 161px"
                : undefined
            }
            width="304"
            height="68"
            decoding={homeNavigation ? "async" : "sync"}
            // On the compact Home, the photograph is the actual LCP. The
            // same logo stays eager, with a precise srcSet hint and lower priority.
            {...(homeNavigation
              ? { fetchPriority: "low" as const }
              : { fetchpriority: "high" })}
            // A redução no scroll usa transform (composição), não altura:
            // animar `height` aqui reflui a barra inteira e gerava CLS.
            className="block h-9 w-auto max-w-[148px] object-contain sm:h-11 sm:max-w-[210px] lg:h-11 xl:h-12 xl:max-w-[230px]"
          />
        </a>

        <MegaMenu grupos={desktopGrupos} />

        <div className="flex items-center gap-2">
          {!homeNavigation && (
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("openSmartSearch"))
              }
              aria-label="Buscar no portal"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors duration-150 hover:bg-accent/10 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
            >
              <Search
                className="h-5 w-5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </button>
          )}
          <EditorialFunnelButton
            location="header_agendar"
            message={
              editorialContext
                ? `Olá! Quero iniciar atendimento técnico. Contexto: ${editorialContext}.`
                : "Olá! Quero iniciar atendimento técnico pela página que estou consultando."
            }
            aria-label="Iniciar atendimento técnico"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-accent px-3 text-sm font-bold text-accent-foreground shadow-sm transition-[background-color,box-shadow] duration-150 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 motion-reduce:transition-none sm:px-4"
          >
            <span className="sm:hidden">Ajuda</span>
            <span className="hidden sm:inline">Iniciar atendimento</span>
          </EditorialFunnelButton>

          <div
            ref={menuRef}
            className="relative lg:hidden"
            onBlur={(event) => {
              if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) {
                setMenuOpen(false);
              }
            }}
          >
            <button
              ref={buttonRef}
              type="button"
              disabled={!menuReady}
              onClick={() => setMenuOpen((v) => !v)}
              onKeyDown={onButtonKeyDown}
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors hover:bg-accent/10 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {homeNavigation && (
                <span className="home-mobile-menu__button-label">Menu</span>
              )}
              {menuOpen ? (
                <X className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Menu
                  className="h-5 w-5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              )}
            </button>

            <nav
              id="site-menu"
              hidden={!menuOpen}
              aria-label={
                homeNavigation ? "Menu mobile" : "Menu de navegação"
              }
              className={
                !menuOpen
                  ? "hidden"
                  : homeNavigation
                    ? "home-mobile-menu"
                    : "menu-panel absolute right-0 top-[calc(100%+8px)] z-50 max-h-[calc(100dvh-var(--site-header-height)-16px)] w-[min(92vw,360px)] origin-top-right overflow-y-auto overscroll-contain rounded-2xl border border-border bg-background p-3 text-foreground shadow-[var(--shadow-xl)]"
              }
            >
              {menuOpen && (
                <>
                  {homeNavigation ? (
                    <div ref={listRef} className="home-mobile-menu__body">
                      <p className="home-mobile-menu__eyebrow">Navegação</p>
                      <HomeMenuLinks onNavigate={() => setMenuOpen(false)} />
                    </div>
                  ) : (
                    <div
                      ref={listRef}
                      onKeyDown={onMenuKeyDown}
                      className="space-y-2"
                    >
                      <p className="px-2 pb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Navegação
                      </p>
                      {[...primaryNav, ...mobileExtra].map((item) => (
                        <a
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
                        >
                          <item.icon
                            className="h-4 w-4 shrink-0 text-accent"
                            aria-hidden="true"
                          />
                          {item.label}
                        </a>
                      ))}
                      <div className="border-t border-border pt-2">
                        {megaGrupos
                          .filter((g) => g.colunas?.length)
                          .map((g) => (
                            <details
                              key={g.id}
                              className="group rounded-lg border border-border/70"
                            >
                              <summary className="min-h-11 cursor-pointer rounded-lg px-3 py-3 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent">
                                {g.label} — explorar
                              </summary>
                              <div className="space-y-3 px-3 pb-3">
                                {g.colunas?.map((col) => (
                                  <div key={col.titulo}>
                                    <p className="py-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                                      {col.titulo}
                                    </p>
                                    {col.links.map((link) => (
                                      <a
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setMenuOpen(false)}
                                        className="block min-h-11 rounded-md px-2 py-2 text-sm text-foreground/85 hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                                      >
                                        {link.label}
                                      </a>
                                    ))}
                                  </div>
                                ))}
                                {g.destaque && (
                                  <a
                                    href={g.destaque.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="block min-h-11 rounded-md px-2 py-2 text-sm font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                                  >
                                    {g.destaque.cta}
                                  </a>
                                )}
                              </div>
                            </details>
                          ))}
                      </div>
                    </div>
                  )}
                  <div
                    className={
                      homeNavigation
                        ? "home-mobile-menu__action"
                        : "mt-3 border-t border-border pt-3"
                    }
                  >
                    <EditorialFunnelButton
                      location="header_mobile_agendar"
                      message={
                        editorialContext
                          ? `Olá! Quero iniciar atendimento técnico. Contexto: ${editorialContext}.`
                          : "Olá! Quero iniciar atendimento técnico pela página que estou consultando."
                      }
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-bold text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                    >
                      Iniciar atendimento
                    </EditorialFunnelButton>
                    {!homeNavigation && (
                      <a
                        href="/contato"
                        onClick={() => setMenuOpen(false)}
                        className="mt-2 block rounded-md p-2 text-center text-sm font-medium text-foreground/80 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        Atendimento manual
                      </a>
                    )}
                  </div>
                </>
              )}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};
