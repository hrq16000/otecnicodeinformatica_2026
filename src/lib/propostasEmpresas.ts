import { z } from "zod";

/** Landing B2B isolada (anúncio): rota única, fora da navegação do site. */
export const EMPRESAS_LP_PATH = "/suporte-ti-empresas";

export const PLANOS_EMPRESA = [
  { id: "essencial", nome: "Essencial", porte: "até 5 computadores", preco: "R$ 499/mês" },
  { id: "profissional", nome: "Profissional", porte: "até 10 computadores", preco: "R$ 899/mês" },
  { id: "empresarial", nome: "Empresarial", porte: "até 20 computadores", preco: "R$ 1.499/mês" },
] as const;

export type PlanoEmpresaId = (typeof PLANOS_EMPRESA)[number]["id"];

export const CIDADES_ATENDIDAS = ["Curitiba/PR", "São José dos Pinhais/PR"] as const;

const utm = z.string().trim().max(120).optional();

export const PropostaEmpresaSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome.").max(100, "Nome muito longo."),
  empresa: z.string().trim().min(2, "Informe o nome da empresa.").max(120, "Nome da empresa muito longo."),
  email: z.string().trim().max(255, "E-mail muito longo.").email("Informe um e-mail válido."),
  telefone: z
    .string()
    .trim()
    .max(20, "Telefone muito longo.")
    .refine((v) => {
      const d = v.replace(/\D/g, "");
      return d.length === 10 || d.length === 11;
    }, "Informe o telefone com DDD."),
  cidade: z.enum(CIDADES_ATENDIDAS, { message: "Selecione a cidade da empresa." }),
  computadores: z.coerce
    .number({ message: "Informe o número de computadores." })
    .int("Use um número inteiro.")
    .min(1, "Informe o número de computadores.")
    .max(500, "Para estruturas maiores, descreva na mensagem."),
  mensagem: z.string().trim().max(1500, "Mensagem muito longa.").optional(),
  plano: z.enum(["essencial", "profissional", "empresarial"]).optional(),
  /** Campo-armadilha: pessoas deixam vazio. */
  site: z.string().max(200).optional(),
  utmSource: utm,
  utmMedium: utm,
  utmCampaign: utm,
});

export type PropostaEmpresaInput = z.input<typeof PropostaEmpresaSchema>;
export type PropostaEmpresa = z.output<typeof PropostaEmpresaSchema>;
