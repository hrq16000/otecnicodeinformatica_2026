import CFTVCityTemplate from "./CFTVCityTemplate";

const CFTVLitoral = () => (
  <CFTVCityTemplate
    city="Litoral do Paraná"
    slug="litoral"
    neighborhoods={["Itapoá Centro", "Barra do Saí", "Praia de Itapoá", "Guaratuba Centro", "Praia Central", "Caiobá", "Cohapar", "Brejatuba", "Piçarras"]}
    cityDescription="Casas de praia e imóveis no litoral do Paraná ficam desocupados durante grande parte do ano, tornando-se alvos fáceis para invasores. O monitoramento remoto por câmeras permite que você vigie seu imóvel de qualquer lugar do mundo, diretamente pelo celular."
    localStats="Imóveis de veraneio sem monitoramento são os que mais sofrem com furtos e vandalismo no litoral paranaense. Câmeras com acesso remoto permitem acionar a polícia em tempo real, mesmo estando em Curitiba ou em outra cidade."
  />
);

export default CFTVLitoral;
