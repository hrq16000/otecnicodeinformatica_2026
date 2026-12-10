// Canonical metadata for existing dedicated symptom owners.
// Shared by React, static prerender and inventory; no new routes or policy.
export const DEDICATED_PROBLEM_OWNERS = Object.freeze(
  [
    {
      slug: "notebook-nao-liga",
      title: "Notebook não liga? O que testar com segurança | O Técnico",
      h1:
        "Notebook não liga: o que pode estar acontecendo e como é feito o diagnóstico",
      description:
        "Notebook não liga, acende a luz sem imagem ou liga e desliga? Veja testes externos seguros, causas possíveis e quando interromper as tentativas.",
      source: "src/pages/problemas/NotebookNaoLiga.tsx",
    },
    {
      slug: "computador-lento",
      title: "Computador lento: causas, testes e quando SSD ou RAM ajudam",
      h1:
        "Computador lento: sintomas, causas possíveis e o que realmente resolve",
      description:
        "Computador ou notebook lento? Veja como separar armazenamento, memória, temperatura e software antes de formatar ou fazer upgrade.",
      source: "src/pages/problemas/ComputadorLento.tsx",
    },
  ].map(Object.freeze),
);
export const NOTEBOOK_NAO_LIGA_META = DEDICATED_PROBLEM_OWNERS[0];
export const COMPUTADOR_LENTO_META = DEDICATED_PROBLEM_OWNERS[1];
