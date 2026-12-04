// Fachada do frontend para a política comercial compartilhada.
import commercialPolicy from "../../../config/commercial-policy.mjs";

export { getAttendanceRate } from "../../../config/commercial-policy.mjs";
export type { AttendanceRate, AttendanceRates, NormalAttendanceRate, EmergencyAttendanceRate, OvernightAttendanceRate, AssemblyRate, AssemblyRates } from "../../../config/commercial-policy.mjs";

export const commercialConfig = commercialPolicy;
export const OS_PREFIX = commercialConfig.osPrefix;
export const OS_FORMAT_LABEL = commercialConfig.osFormatLabel;

export default commercialConfig;
