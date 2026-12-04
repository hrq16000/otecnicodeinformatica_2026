import { useEffect, useState } from "react";
import { Activity, Gauge, Thermometer } from "lucide-react";

const EXAMPLES = [
  {
    name: "Fluidez do jogo",
    unit: "FPS",
    before: 45,
    after: 60,
    max: 75,
    Icon: Gauge,
  },
  {
    name: "Tempo de inicialização",
    unit: "s",
    before: 80,
    after: 40,
    max: 100,
    Icon: Activity,
  },
  {
    name: "Temperatura em carga",
    unit: "°C",
    before: 85,
    after: 70,
    max: 100,
    Icon: Thermometer,
  },
] as const;

export function PerformanceSimulator() {
  const [enabled, setEnabled] = useState(false);
  const [level, setLevel] = useState(0);
  useEffect(() => {
    setEnabled(true);
  }, []);
  return (
    <section
      className="oti-simulator py-10 md:py-16"
      aria-labelledby="oti-simulator-title"
    >
      <div className="container mx-auto">
        <div className="oti-simulator__grid">
          <div>
            <p className="oti-tech-kicker">Bancada virtual / demonstração</p>
            <h2
              id="oti-simulator-title"
              className="mt-3 font-heading text-2xl font-bold md:text-4xl"
            >
              O que uma otimização pode mudar?
            </h2>
            <p className="mt-3 text-base leading-relaxed">
              Compare um cenário ilustrativo antes e depois de uma intervenção.
              Cada equipamento exige diagnóstico e medições reais.
            </p>
            <p id="oti-sim-note" className="mt-4 text-sm font-medium">
              Simulação fictícia para explicar as métricas — não representa
              resultados de clientes, previsão, garantia ou orçamento.
            </p>
            <label
              htmlFor="oti-sim-level"
              className="mt-6 block text-sm font-semibold"
            >
              Modo demonstrativo: {level}% do cenário
            </label>
            <input
              id="oti-sim-level"
              type="range"
              min={0}
              max={100}
              step={10}
              value={level}
              disabled={!enabled}
              onChange={(e) => setLevel(Number(e.currentTarget.value))}
              aria-describedby="oti-sim-note"
              className="oti-simulator__range"
            />
            <div className="flex justify-between gap-3 text-xs">
              <span>Cenário inicial</span>
              <span>Cenário otimizado</span>
            </div>
          </div>
          <dl className="oti-simulator__metrics" aria-live="off">
            {EXAMPLES.map(({ name, unit, before, after, max, Icon }) => {
              const value = Math.round(
                before + ((after - before) * level) / 100,
              );
              return (
                <div key={name} className="oti-simulator__metric">
                  <dt className="flex items-center gap-2 text-sm">
                    <Icon aria-hidden="true" size={17} />
                    {name}
                  </dt>
                  <dd className="mt-1 flex items-baseline justify-between gap-2">
                    <strong className="text-3xl font-bold tabular-nums">
                      {value} <span className="text-sm">{unit}</span>
                    </strong>
                    <span className="text-xs">Exemplo</span>
                  </dd>
                  <div aria-hidden="true" className="oti-simulator__track">
                    <div style={{ transform: `scaleX(${value / max})` }} />
                  </div>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}
