// Fachada tipada para a política comercial canônica compartilhada com scripts Node.
// Fonte única: config/commercial-policy.json. Não duplicar valores neste arquivo.
import commercialPolicy from "../../../config/commercial-policy.json" with { type: "json" };

export const commercialConfig = commercialPolicy;
export const OS_PREFIX = commercialConfig.osPrefix;
export const OS_FORMAT_LABEL = commercialConfig.osFormatLabel;

export default commercialConfig;
