/**
 * Compatibilidade com o shell anterior. Não coleta localização no carregamento.
 * Localidade manual/CEP continua no funil canônico; uma ação explícita do
 * visitante pode solicitar localização pelo adaptador do motor, nunca por timer.
 */
export const GeoAutoDetect = () => null;

export default GeoAutoDetect;
