import { BairroLocalLayout } from "@/components/bairro/BairroLocalLayout";
import { HOME_PHOTOGRAPHY } from "@/components/home/homePhotography";
import { BAIRROS } from "@/lib/bairrosData";
import type { FotoCuradaDeBairro } from "@/lib/galeriaBairro";

const diagnostico = HOME_PHOTOGRAPHY.diagnostico;
const fotoBatel: FotoCuradaDeBairro = {
  slug: "batel-diagnostico",
  src: diagnostico.src,
  alt: diagnostico.alt,
  width: diagnostico.width,
  height: diagnostico.height,
  autor: diagnostico.author,
  autorUrl: diagnostico.source,
  origem: diagnostico.source,
  licenca: diagnostico.license,
  licencaUrl: diagnostico.licenseUrl,
  fonte: "pexels",
  avifSrcSet:
    "/fotos/batel/diagnostico-480.avif 480w, /fotos/batel/diagnostico-768.avif 768w",
  webpSrcSet: `/fotos/batel/diagnostico-480.webp 480w, ${diagnostico.src} 768w`,
};

const Batel = () => (
  <BairroLocalLayout data={BAIRROS["batel"]} illustrativePhoto={fotoBatel} />
);

export default Batel;
