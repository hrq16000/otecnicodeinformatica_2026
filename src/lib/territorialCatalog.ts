/**
 * Cadastro geográfico funcional. Não é fonte de rotas, sitemap ou cobertura.
 * Fonte e data são da consulta, não da vigência jurídica de cada limite.
 */
export const TERRITORIAL_REFERENCE_DATE = "2026-12-09";
export const TERRITORIAL_SOURCES = {
  amep: "https://www.amep.pr.gov.br/FAQ/Municipios-da-Regiao-Metropolitana-de-Curitiba",
  ibge: "https://www.ibge.gov.br/explica/codigos-dos-municipios.php",
  curitiba: "https://www.curitiba.pr.gov.br/noticias/populacao-recebe-noticias-personalizadas-dos-bairros-via-whatsapp/50663",
  sjp: "https://www.sjp.pr.gov.br/mapas-do-municipio/",
  sjpStatistics: "https://www.sjp.pr.gov.br/estimativa-da-populacao-e-numero-de-domicilios-por-bairro/",
  sjpLaw112: "https://www.sjp.pr.gov.br/wp-content/uploads/2020/05/LC-112-2016_BAIRROS.pdf",
  sjpUrbanLaw: "https://www.sjp.pr.gov.br/legislacao-urbana/",
} as const;

export type TerritorialKind = "municipio" | "bairro" | "distrito" | "localidade" | "alias";
export type OperationalCoverage = "propria" | "parceiro" | "nao_confirmada";

interface TerritorialRecord {
  id: string;
  kind: TerritorialKind;
  name: string;
  municipality: string;
  ibge: string;
  uf: "PR";
  aliases: string[];
  existingEditorialSlug: string | null;
  sources: string[];
  referenceDate: string;
  classification: "confirmada" | "pendente";
  /** Documentary evidence, independent of acceptance by EntryLocality. */
  documentaryKind?: "bairro_denominacao_municipal" | "bairro_lei_112_2016";
  selectable: boolean;
  coverage: OperationalCoverage;
  modalities: readonly string[];
  editorialEligibility: "independente_da_dimensao";
}

// Deliberately conservative: geography does not establish a technician, a
// modality, or a service promise. Existing editorial policy remains separate.
const defaults = {
  uf: "PR",
  referenceDate: TERRITORIAL_REFERENCE_DATE,
  coverage: "nao_confirmada",
  modalities: [],
  editorialEligibility: "independente_da_dimensao",
} as const;

const municipalityRows: Array<[string, string, string | null]> = [
  [
    "Curitiba",
    "4106902",
    "curitiba"
  ],
  [
    "São José dos Pinhais",
    "4125506",
    "sao-jose-pinhais"
  ],
  [
    "Almirante Tamandaré",
    "4100400",
    "almirante-tamandare"
  ],
  [
    "Araucária",
    "4101804",
    "araucaria"
  ],
  [
    "Campina Grande do Sul",
    "4104006",
    null
  ],
  [
    "Campo Largo",
    "4104204",
    "campo-largo"
  ],
  [
    "Campo Magro",
    "4104253",
    "campo-magro"
  ],
  [
    "Colombo",
    "4105805",
    "colombo"
  ],
  [
    "Fazenda Rio Grande",
    "4107652",
    "fazenda-rio-grande"
  ],
  [
    "Pinhais",
    "4119152",
    "pinhais"
  ],
  [
    "Piraquara",
    "4119509",
    "piraquara"
  ],
  [
    "Quatro Barras",
    "4120804",
    "quatro-barras"
  ],
  [
    "Adrianópolis",
    "4100202",
    null
  ],
  [
    "Agudos do Sul",
    "4100301",
    null
  ],
  [
    "Balsa Nova",
    "4102307",
    null
  ],
  [
    "Bocaiúva do Sul",
    "4103107",
    null
  ],
  [
    "Campo do Tenente",
    "4104105",
    null
  ],
  [
    "Cerro Azul",
    "4105201",
    null
  ],
  [
    "Contenda",
    "4106209",
    null
  ],
  [
    "Doutor Ulysses",
    "4128633",
    null
  ],
  [
    "Itaperuçu",
    "4111258",
    null
  ],
  [
    "Lapa",
    "4113205",
    null
  ],
  [
    "Mandirituba",
    "4114302",
    null
  ],
  [
    "Piên",
    "4119103",
    null
  ],
  [
    "Quitandinha",
    "4121208",
    null
  ],
  [
    "Rio Branco do Sul",
    "4122206",
    null
  ],
  [
    "Rio Negro",
    "4122305",
    null
  ],
  [
    "Tijucas do Sul",
    "4127601",
    null
  ],
  [
    "Tunas do Paraná",
    "4127882",
    null
  ]
];
export const RMC_MUNICIPALITIES: TerritorialRecord[] = municipalityRows.map(([name, ibge, existingEditorialSlug]) => ({
  ...defaults, id: ibge, kind: "municipio", name, municipality: name, ibge,
  aliases: [], existingEditorialSlug, sources: [TERRITORIAL_SOURCES.amep, TERRITORIAL_SOURCES.ibge],
  classification: "confirmada", selectable: true,
}));
export const RMC_MUNICIPALITY_IDS: Record<string, string> = Object.fromEntries(RMC_MUNICIPALITIES.map(r => [r.name, r.ibge]));
export const RMC_MUNICIPALITY_NAMES = RMC_MUNICIPALITIES.map(r => r.name);

const curitibaRows: Array<[string, string | null]> = [
  [
    "Abranches",
    null
  ],
  [
    "Água Verde",
    "agua-verde"
  ],
  [
    "Ahú",
    null
  ],
  [
    "Alto Boqueirão",
    null
  ],
  [
    "Alto da Glória",
    null
  ],
  [
    "Alto da XV",
    null
  ],
  [
    "Atuba",
    null
  ],
  [
    "Augusta",
    null
  ],
  [
    "Bacacheri",
    "bacacheri"
  ],
  [
    "Bairro Alto",
    null
  ],
  [
    "Barreirinha",
    null
  ],
  [
    "Batel",
    "batel"
  ],
  [
    "Bigorrilho",
    "bigorrilho"
  ],
  [
    "Boa Vista",
    "boa-vista"
  ],
  [
    "Bom Retiro",
    null
  ],
  [
    "Boqueirão",
    "boqueirao"
  ],
  [
    "Butiatuvinha",
    null
  ],
  [
    "Cabral",
    "cabral"
  ],
  [
    "Cachoeira",
    null
  ],
  [
    "Cajuru",
    "cajuru"
  ],
  [
    "Campina do Siqueira",
    null
  ],
  [
    "Campo Comprido",
    null
  ],
  [
    "Campo de Santana",
    null
  ],
  [
    "Capão da Imbuia",
    null
  ],
  [
    "Capão Raso",
    null
  ],
  [
    "Cascatinha",
    null
  ],
  [
    "Caximba",
    null
  ],
  [
    "Centro",
    "centro"
  ],
  [
    "Centro Cívico",
    null
  ],
  [
    "Cidade Industrial",
    "cic"
  ],
  [
    "Cristo Rei",
    null
  ],
  [
    "Fanny",
    null
  ],
  [
    "Fazendinha",
    null
  ],
  [
    "Ganchinho",
    null
  ],
  [
    "Guabirotuba",
    null
  ],
  [
    "Guaíra",
    null
  ],
  [
    "Hauer",
    "hauer"
  ],
  [
    "Hugo Lange",
    null
  ],
  [
    "Jardim Botânico",
    null
  ],
  [
    "Jardim das Américas",
    null
  ],
  [
    "Jardim Social",
    null
  ],
  [
    "Juvevê",
    "juveve"
  ],
  [
    "Lamenha Pequena",
    null
  ],
  [
    "Lindóia",
    null
  ],
  [
    "Mercês",
    "merces"
  ],
  [
    "Mossunguê",
    null
  ],
  [
    "Novo Mundo",
    "novo-mundo"
  ],
  [
    "Orleans",
    null
  ],
  [
    "Parolin",
    null
  ],
  [
    "Pilarzinho",
    null
  ],
  [
    "Pinheirinho",
    "pinheirinho"
  ],
  [
    "Portão",
    "portao"
  ],
  [
    "Prado Velho",
    null
  ],
  [
    "Rebouças",
    "reboucas"
  ],
  [
    "Riviera",
    null
  ],
  [
    "Santa Cândida",
    null
  ],
  [
    "Santa Felicidade",
    "santa-felicidade"
  ],
  [
    "Santa Quitéria",
    null
  ],
  [
    "Santo Inácio",
    null
  ],
  [
    "São Braz",
    null
  ],
  [
    "São Francisco",
    null
  ],
  [
    "São João",
    null
  ],
  [
    "São Lourenço",
    null
  ],
  [
    "São Miguel",
    null
  ],
  [
    "Seminário",
    null
  ],
  [
    "Sítio Cercado",
    "sitio-cercado"
  ],
  [
    "Taboão",
    null
  ],
  [
    "Tarumã",
    null
  ],
  [
    "Tatuquara",
    null
  ],
  [
    "Tingui",
    "tingui"
  ],
  [
    "Uberaba",
    null
  ],
  [
    "Umbará",
    null
  ],
  [
    "Vila Izabel",
    null
  ],
  [
    "Vista Alegre",
    null
  ],
  [
    "Xaxim",
    "xaxim"
  ]
];
export const CURITIBA_OFFICIAL_NEIGHBORHOODS: TerritorialRecord[] = curitibaRows.map(([name, existingEditorialSlug]) => ({
  ...defaults, id: "4106902:" + name, kind: "bairro", name, municipality: "Curitiba", ibge: "4106902",
  aliases: name === "Cidade Industrial" ? ["CIC", "CIC (Cidade Industrial)"] : [],
  existingEditorialSlug, sources: [TERRITORIAL_SOURCES.curitiba], classification: "confirmada", selectable: true,
}));
export const CURITIBA_SEARCH_REFERENCES: TerritorialRecord[] = ["Champagnat", "Ecoville"].map(name => ({
  ...defaults, id: "4106902:alias:" + name, kind: "alias", name, municipality: "Curitiba", ibge: "4106902",
  aliases: [], existingEditorialSlug: null, sources: [TERRITORIAL_SOURCES.curitiba], classification: "pendente", selectable: true,
}));

// Municipality publishes these names on its map. This is not a legal
// classification of all current neighborhoods/districts. Do not expose as
// validated neighborhoods until the entry contract supports this distinction.
const sjpRows: Array<[string, string | null]> = [
  [
    "Academia",
    "academia-sjp"
  ],
  [
    "Cachoeira",
    null
  ],
  [
    "Dom Rodrigo",
    null
  ],
  [
    "Rio Pequeno",
    "rio-pequeno-sjp"
  ],
  [
    "Área Institucional Aeroportuária",
    null
  ],
  [
    "Campina do Taquaral",
    null
  ],
  [
    "Guatupê",
    "guatupe"
  ],
  [
    "Roseira de São Sebastião",
    null
  ],
  [
    "Afonso Pena",
    "afonso-pena"
  ],
  [
    "Campo Largo da Roseira",
    "campo-largo-roseira-sjp"
  ],
  [
    "Iná",
    null
  ],
  [
    "Santo Antônio",
    null
  ],
  [
    "Águas Belas",
    null
  ],
  [
    "Centro",
    null
  ],
  [
    "Ipê",
    "ipe-sjp"
  ],
  [
    "São Cristóvão",
    "sao-cristovao"
  ],
  [
    "Aristocrata",
    "aristocrata"
  ],
  [
    "Cidade Jardim",
    "cidade-jardim-sjp"
  ],
  [
    "Itália",
    "italia-sjp"
  ],
  [
    "São Domingos",
    "sao-domingos"
  ],
  [
    "Arujá",
    null
  ],
  [
    "Colônia Rio Grande",
    null
  ],
  [
    "Jurema",
    null
  ],
  [
    "São Marcos",
    "sao-marcos"
  ],
  [
    "Aviação",
    "aviacao"
  ],
  [
    "Contenda",
    null
  ],
  [
    "Miringuava",
    null
  ],
  [
    "São Pedro",
    null
  ],
  [
    "Barro Preto",
    "barro-preto"
  ],
  [
    "Costeira",
    "costeira"
  ],
  [
    "Ouro Fino",
    "ouro-fino-sjp"
  ],
  [
    "Zacarias",
    null
  ],
  [
    "Bom Jesus",
    null
  ],
  [
    "Cristal",
    null
  ],
  [
    "Parque da Fonte",
    "parque-da-fonte"
  ],
  [
    "Boneca do Iguaçu",
    "boneca-do-iguacu-sjp"
  ],
  [
    "Cruzeiro",
    "cruzeiro"
  ],
  [
    "Pedro Moro",
    "pedro-moro-sjp"
  ],
  [
    "Borda do Campo",
    "borda-do-campo-sjp"
  ],
  [
    "Del Rey",
    "del-rey"
  ],
  [
    "Quissisana",
    "quississana-sjp"
  ]
];
// Article 1 creates Cachoeira/Miringuava; article 2 changes Contenda/São Marcos.
const sjpLaw112Names = new Set(["Cachoeira", "Miringuava", "Contenda", "São Marcos"]);
// The municipal population table lists all 41 map names; "Área Inst.
// Aeroportuária" is the abbreviated table label. This is documentary
// evidence, not an automatic legal/operational or editorial promotion.
export const SJP_MAPPED_LOCALITIES: TerritorialRecord[] = sjpRows.map(([name, existingEditorialSlug]) => ({
  ...defaults, id: "4125506:" + name, kind: "localidade", name, municipality: "São José dos Pinhais", ibge: "4125506",
  aliases: name === "Quissisana" ? ["Quississana"] : [], existingEditorialSlug,
  sources: [TERRITORIAL_SOURCES.sjp, TERRITORIAL_SOURCES.sjpStatistics, ...(sjpLaw112Names.has(name) ? [TERRITORIAL_SOURCES.sjpLaw112, TERRITORIAL_SOURCES.sjpUrbanLaw] : [])],
  documentaryKind: sjpLaw112Names.has(name) ? "bairro_lei_112_2016" : "bairro_denominacao_municipal",
  classification: "pendente", selectable: false,
}));
export const SJP_CLASSIFICATION_PENDING = ["Colônia Murici", "Braga", "São Francisco"] as const;
// Historical labels are not live aliases: Colônia Rio Grande refers to
// different areas across periods. Do not use these to confirm locality.
export const SJP_HISTORICAL_NAMES = [
  { current: "Colônia Rio Grande", historical: "Zaniolo" },
  { current: "Parque da Fonte", historical: "Independência" },
  { current: "Santo Antônio", historical: "Colônia Rio Grande" },
] as const;
export const SJP_DISTRICT_EVIDENCE = {
  name: "Colônia Murici",
  municipalityIbge: "4125506",
  districtIbge: "412550615",
  source: "https://geoftp.ibge.gov.br/cartas_e_mapas/mapas_para_fins_de_levantamentos_estatisticos/censo_demografico_2022/mapas_urbanos_estatisticos/PR/sao_jose_dos_pinhais_4125506/412550615/sao_jose_dos_pinhais_412550615_colonia_murici_15_mue_a0.pdf",
  reference: "Censo 2022",
  selectable: false,
} as const;
export const TERRITORIAL_CATALOG = [...RMC_MUNICIPALITIES, ...CURITIBA_OFFICIAL_NEIGHBORHOODS, ...CURITIBA_SEARCH_REFERENCES, ...SJP_MAPPED_LOCALITIES];
export const FUNCTIONAL_CURITIBA_OPTIONS = [
  ...CURITIBA_OFFICIAL_NEIGHBORHOODS.map(r => r.name === "Cidade Industrial" ? "CIC (Cidade Industrial)" : r.name),
  ...CURITIBA_SEARCH_REFERENCES.map(r => r.name),
];
