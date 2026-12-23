// Static, public hints only. Importing this module must not load the funnel
// catalogue or runtime. The canonical resolver validates options on interaction.
import type { EquipmentId } from "./triageConfig";

export type TriagePreset = {
  equipment?: EquipmentId;
  symptom?: string;
  /** Editable device type advertised by a specific service route. */
  tipo?: "desktop" | "notebook";
  namedDevice?: "monitor" | "impressora";
  businessIntent?: "dados";
  businessImpact?: "preventiva";
  /** Rótulo curto da regra que casou — usado só em telemetria. */
  source: string;
};

type Rule = TriagePreset & { test: RegExp };

/** Da rota mais específica para a mais genérica. */
const RULES: Rule[] = [
  { test: /^\/servicos\/conserto-tv/, equipment: "tv", source: "servico_tv" },
  { test: /^\/servicos\/conserto-monitor(?:\/|$)/, equipment: "outro", namedDevice: "monitor", source: "servico_monitor" },
  { test: /^\/servicos\/conserto-placa/, equipment: "pc", symptom: "nao-liga-placa", source: "servico_placa" },
  { test: /^\/servicos\/limpeza-interna-notebook(?:\/|$)/, equipment: "pc", symptom: "limpeza-interna", tipo: "notebook", source: "servico_limpeza_notebook" },
  { test: /^\/servicos\/limpeza-interna-computador(?:\/|$)/, equipment: "pc", symptom: "limpeza-interna", tipo: "desktop", source: "servico_limpeza_pc" },
  { test: /^\/servicos\/pc-gamer/, equipment: "pc", source: "servico_pc_gamer" },
  { test: /^\/servicos\/montagem-de-pc/, equipment: "pc", source: "servico_montagem" },
  // Business pages advertise a need, not a PC or an agreed contract.
  { test: /^\/servicos\/backup-para-empresas(?:\/|$)/, businessIntent: "dados", source: "servico_pj_backup" },
  { test: /^\/servicos\/manutencao-preventiva-empresas(?:\/|$)/, businessImpact: "preventiva", source: "servico_pj_preventiva" },
  { test: /^\/servicos\/suporte-tecnico-empresarial(?:\/|$)/, source: "servico_pj" },
  { test: /^\/servicos\/suporte-home-office(?:\/|$)/, equipment: "pc", source: "servico_home_office" },
  { test: /^\/problemas\/notebook-nao-liga/, equipment: "pc", symptom: "nao-liga-placa", source: "problema_nao_liga" },
  { test: /^\/problemas\/computador-lento/, equipment: "pc", symptom: "virus-lentidao", source: "problema_lento" },
  { test: /formatacao|formatar/, equipment: "pc", symptom: "windows-sistema", source: "formatacao" },
  { test: /recuperacao-de-dados|recuperar-arquivos/, equipment: "pc", symptom: "recuperar-arquivos", source: "recuperacao" },
  { test: /remocao-de-virus|virus/, equipment: "pc", symptom: "virus-lentidao", source: "virus" },
  { test: /^\/(?:conserto-impressora-curitiba|equipamentos\/impressora|problemas\/impressora-nao-imprime|servicos\/conserto-impressora-3d)(?:\/|$)/, equipment: "outro", namedDevice: "impressora", source: "servico_impressora" },
  { test: /impressora/, equipment: "pc", symptom: "impressora-periferico", source: "impressora" },
  { test: /celular|smartphone|tablet/, equipment: "celular", source: "celular" },
  { test: /videogame|playstation|xbox/, equipment: "videogame", source: "videogame" },
  { test: /surface/, equipment: "surface", source: "surface" },
  { test: /(^|\/)(conserto-de-tv|tv-smart|smart-tv)/, equipment: "tv", source: "tv" },
  { test: /^\/(informatica|tecnico-informatica|arrumar-pc|empresa-de-ti)/, equipment: "pc", source: "cluster_informatica" },
];

export function resolveTriagePresetHint(pathname: string): TriagePreset | null {
  const path = (pathname || "/").split(/[?#]/)[0].toLowerCase();
  for (const rule of RULES) {
    if (rule.test.test(path)) {
      const { test: _, ...hint } = rule;
      return hint;
    }
  }
  return null;
}
