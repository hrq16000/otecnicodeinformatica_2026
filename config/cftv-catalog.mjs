// F-S2: catálogo de referência; preços exclusivamente da política F-S1.
import { commercialConfig } from "./commercial-policy.mjs";
const rates = commercialConfig.electronicSecurity;
export const kit4 = rates.kit4CamerasFullHd;
const entry = (rate, title, description, group) =>
  Object.freeze({ ...rate, title, description, group });
export const cftvCatalog = Object.freeze([
  entry(
    rates.cameraWifiInternal,
    "Câmera Wi-Fi interna",
    "Avaliação de cobertura Wi-Fi, alimentação e posicionamento.",
    "equipamentos",
  ),
  entry(
    rates.cameraWifiExternal,
    "Câmera Wi-Fi externa",
    "Avaliação de exposição ao tempo, rede e alimentação.",
    "equipamentos",
  ),
  entry(
    rates.kit2Cameras,
    "Kit 2 câmeras",
    "Solução inicial para dois pontos de cobertura.",
    "equipamentos",
  ),
  entry(
    kit4,
    "Kit 4 câmeras Full HD",
    "Projeto de quatro pontos, sujeito a avaliação de equipamentos e instalação.",
    "equipamentos",
  ),
  entry(
    rates.kit8Cameras,
    "Kit 8 câmeras",
    "Projeto para oito pontos de cobertura.",
    "equipamentos",
  ),
  entry(
    rates.kit16Cameras,
    "Kit 16 câmeras",
    "Projeto para dezesseis pontos de cobertura.",
    "equipamentos",
  ),
  entry(
    rates.cftvDiagnosis,
    "Diagnóstico CFTV",
    "Análise técnica de falhas ou do sistema existente.",
    "servicos",
  ),
  entry(
    rates.remoteAccessSetup,
    "Configuração de acesso remoto",
    "Avaliação de conectividade e configuração de acesso autorizado.",
    "servicos",
  ),
  entry(
    rates.internalCameraInstallation,
    "Instalação de câmera interna",
    "Avaliação do ponto e das condições para instalação.",
    "servicos",
  ),
  entry(
    rates.externalCameraInstallation,
    "Instalação de câmera externa",
    "Avaliação do ponto, proteção climática e infraestrutura.",
    "servicos",
  ),
  entry(
    rates.reviewUpTo4Cameras,
    "Revisão até 4 câmeras",
    "Revisão técnica de um sistema existente de até quatro pontos.",
    "servicos",
  ),
  entry(
    rates.reviewUpTo8Cameras,
    "Revisão até 8 câmeras",
    "Revisão técnica de um sistema existente de até oito pontos.",
    "servicos",
  ),
  entry(
    rates.reviewUpTo16Cameras,
    "Revisão até 16 câmeras",
    "Revisão técnica de um sistema existente de até dezesseis pontos.",
    "servicos",
  ),
]);
export const cftvTerms =
  "Valores iniciais de referência. Modelo, equipamentos, cabeamento, instalação, deslocamento e viabilidade são avaliados e confirmados em orçamento antes da execução. Gravação contínua e acesso remoto não incluem vigilância humana.";
export function cftvMeta(city) {
  return {
    title: `Câmeras de Segurança e CFTV em ${city} | O Técnico de Informática`,
    description: `Câmeras Wi-Fi, diagnóstico, instalações e kits CFTV em ${city}. Kit 4 câmeras Full HD a partir de ${kit4.priceLabel}, sujeito a orçamento.`,
  };
}
// Não declarar Offer/estoque/preço fechado: o valor é inicial e o HTML
// pré-renderizado legado não contém o catálogo visual.
export function cftvServiceSchema(city, hub = false) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Instalação de Câmeras de Segurança em ${city}`,
    serviceType: "Instalação de CFTV e câmeras de segurança",
    provider: { "@type": "Organization", name: "O Técnico de Informática" },
    areaServed:
      hub || city === "Litoral do Paraná"
        ? { "@type": "AdministrativeArea", name: city }
        : { "@type": "City", name: city },
    description: cftvMeta(city).description,
  };
}
