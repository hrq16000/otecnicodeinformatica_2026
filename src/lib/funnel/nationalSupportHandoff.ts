import { getEquipment, type TriageAnswers } from "./triageConfig";
import { resetForEquipment, resetForSymptom } from "./triageMachine";
import {
  nationalLocality,
  parseNationalLocality,
  type NationalSupportIntent,
} from "./nationalSupport";

/** A current explicit shortcut can replace conflicting device choices; neutral
 * confirmed answers survive the canonical reset helpers. No symptom, power
 * state, customer type, urgency, terms or modality is invented. */
export function applyNationalSupportIntent(
  answers: TriageAnswers,
  intent: NationalSupportIntent,
): TriageAnswers {
  let next: TriageAnswers = {
    ...answers,
    nationalSupport: true,
    termsAccepted: {},
  };
  const locality = intent.locality && nationalLocality(intent.locality);
  const previous = parseNationalLocality(next.fields.bairro ?? "");
  if (
    locality &&
    (previous?.city !== locality.city || previous.uf !== locality.uf)
  ) {
    const fields: Record<string, string> = {
      ...next.fields,
      bairro: locality.label,
    };
    delete fields["private-address"];
    next = { ...next, fields };
  }
  const shortcut = intent.shortcut;
  if (!shortcut) return next;
  if (next.customerType === "business") {
    // PF equipment fields do not belong to the PJ branch. Reuse the existing
    // business description if present; a shortcut is not a diagnosis.
    if (!next.business["biz-descricao"]) {
      const name =
        shortcut === "wifi"
          ? "Wi-Fi"
          : shortcut === "computador"
            ? "computador desktop"
            : shortcut;
      next = {
        ...next,
        business: {
          ...next.business,
          "biz-descricao": `Preciso de atendimento para ${name}.`,
        },
      };
    }
    return next;
  }
  if (
    shortcut === "computador" ||
    shortcut === "notebook" ||
    shortcut === "windows"
  ) {
    next = resetForEquipment(next, "pc");
    const type =
      shortcut === "computador"
        ? "desktop"
        : shortcut === "notebook"
          ? "notebook"
          : undefined;
    if (
      type &&
      getEquipment("pc")
        ?.identityFields.find((f) => f.id === "tipo")
        ?.options?.some((o) => o.value === type)
    ) {
      // Changing the device type is a new explicit choice; do not reuse
      // incompatible model, power or symptom from a different machine.
      if (next.fields.tipo && next.fields.tipo !== type) {
        next = resetForEquipment(resetForEquipment(next, null), "pc");
      }
      next = { ...next, fields: { ...next.fields, tipo: type } };
    }
    if (
      shortcut === "windows" &&
      getEquipment("pc")?.symptomField.options?.some(
        (o) => o.value === "windows-sistema",
      )
    ) {
      next = resetForSymptom(next, "windows-sistema");
    }
    return { ...next, nationalSupport: true };
  }
  const deviceName = {
    impressora: "Impressora",
    internet: "Internet",
    wifi: "Wi-Fi",
  }[shortcut];
  if (!deviceName) return next;
  if (
    next.equipment === "outro" &&
    next.fields["equip-nome"] &&
    next.fields["equip-nome"].toLowerCase() !== deviceName.toLowerCase()
  ) {
    next = resetForEquipment(next, null);
  }
  next = resetForEquipment(next, "outro");
  return {
    ...next,
    nationalSupport: true,
    fields: { ...next.fields, "equip-nome": deviceName },
  };
}
