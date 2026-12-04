/**
 * Os avisos automáticos legados dependiam exclusivamente de horários,
 * estimativas aleatórias e frases sem fonte de evidência. Fail-closed:
 * uma preferência administrativa não comprova disponibilidade ou demanda.
 *
 * Mantemos este export para compatibilidade do shell e o armazenamento de
 * preferências existente intacto. Provas editoriais verificadas e outras
 * funcionalidades sociais não são afetadas. Nenhum timer ou coleta de
 * localidade é iniciado por este provedor, na Home ou em outra rota.
 */
export const SocialProofProvider = () => null;
