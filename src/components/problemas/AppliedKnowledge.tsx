import { ContextualRealImage } from "@/components/RealImageSection";
import type { ContextualPhoto } from "@/components/RealImageSection";
import { Link } from "@/lib/router-compat";

interface Verification {
  title: string;
  check: string;
  meaning: string;
  photo?: ContextualPhoto;
}

interface Knowledge {
  title: string;
  stop: string;
  checks: Verification[];
  next: { to: string; label: string; explanation: string };
  source: { url: string; label: string };
}

// Recortes focais dos materiais aprovados. Nenhum diagnóstico definitivo,
// nova URL, FAQ ou CTA comercial. Proveniência detalhada no handoff R17-F4.
const KNOWLEDGE: Record<string, Knowledge | undefined> = {
  "notebook-nao-liga": {
    title: "Separe energia, vídeo e inicialização pelo resultado",
    stop: "Se houve líquido, cheiro de queimado, bateria deformada ou calor anormal, não faça estes testes.",
    checks: [
      {
        title: "Sem sinais de energia",
        check: "Observe se há algum indicador ao conectar o carregador compatível e se a tomada funciona com outro aparelho seguro.",
        meaning: "Sem resposta, a alimentação ganha prioridade; isso não prova defeito na bateria ou na placa.",
      },
      {
        title: "Há sinais de funcionamento, mas a tela permanece apagada",
        check: "Se o modelo tiver saída de vídeo externa compatível, conecte um monitor e selecione nele a entrada correta.",
        meaning: "Imagem externa sugere investigar a tela interna e seu caminho de vídeo. Sem imagem externa, ainda não é possível concluir a causa.",
        photo: {
          src: "/blog/monitor-sem-sinal-o-que-verificar.jpg",
          srcSet: "/blog/monitor-sem-sinal-o-que-verificar-768.webp 768w, /blog/monitor-sem-sinal-o-que-verificar.webp 1200w",
          alt: "Ponta de um cabo HDMI com conector metálico e contatos visíveis",
          width: 1200,
          height: 630,
          caption: "Este é um conector HDMI de tamanho padrão. Se o notebook tiver saída compatível, use um cabo adequado e selecione a entrada correspondente no monitor. Alguns modelos usam outra conexão de vídeo; não force o encaixe.",
          credit: "Kannan Shanmugam (Wikimedia Commons)",
          source: "https://commons.wikimedia.org/wiki/File:HDMI_Cable.JPG",
          license: "CC BY-SA 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
        },
      },
      {
        title: "O logotipo aparece, mas o sistema não carrega",
        check: "Anote o texto ou código apresentado, sem redefinir o firmware ou reinstalar o sistema.",
        meaning: "Há uma etapa de inicialização alcançada; investigue a falha de boot preservando os arquivos.",
      },
    ],
    next: {
      to: "/ferramentas/roteiro-falha-de-inicializacao",
      label: "Roteiro de falha de inicialização",
      explanation: "Use as etapas correspondentes aos sinais observados, sem avançar para recuperação destrutiva.",
    },
    source: {
      url: "https://www.dell.com/support/kbdoc/pt-br/000124389/solucionar-problemas-de-energia-em-um-notebook-dell",
      label: "Dell Support — distinguir falhas de energia e inicialização",
    },
  },
  "computador-lento": {
    title: "Observe o gargalo durante a tarefa que fica lenta",
    stop: "Se houver ruídos mecânicos novos, erros de leitura, calor anormal ou arquivos críticos sem cópia, interrompa testes intensivos e priorize a preservação dos dados.",
    checks: [
      {
        title: "Memória e armazenamento",
        check: "No Windows, abra o Gerenciador de Tarefas e compare memória e disco durante a tarefa habitual.",
        meaning: "Memória perto do limite ao alternar programas sugere pressão de RAM. Disco ocupado durante abertura de arquivos sugere investigar armazenamento e processos; nenhuma leitura isolada confirma defeito.",
        photo: {
          src: "/blog/como-fazer-upgrade-ssd-nvme.jpg",
          srcSet: "/blog/como-fazer-upgrade-ssd-nvme-768.webp 768w, /blog/como-fazer-upgrade-ssd-nvme.webp 1200w",
          alt: "Dois SSDs no formato M.2, um NVMe e um SATA, lado a lado",
          width: 1200,
          height: 630,
          caption: "M.2 é o formato físico; SATA e NVMe usam protocolos distintos; NVMe utiliza PCI Express. O encaixe e o tamanho, sozinhos, não garantem compatibilidade. Consulte a especificação do modelo antes de escolher um SSD.",
          credit: "User5515 (Wikimedia Commons)",
          source: "https://commons.wikimedia.org/wiki/File:256GB_2230_NVME_SSD_%2B_256GB_NGFF_SSD.jpg",
          license: "CC0 1.0",
          licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
        },
      },
      {
        title: "Processos e temperatura",
        check: "Compare a resposta logo após iniciar o sistema e depois de uso normal; observe quais processos consomem CPU.",
        meaning: "Um processo persistente ou piora progressiva orienta investigações diferentes. Não compre componentes nem desative proteções com base em um único indicador.",
      },
    ],
    next: {
      to: "/ferramentas/checklist-computador-lento",
      label: "Checklist de computador lento",
      explanation: "Cruze os sinais com a finalidade da máquina antes de decidir entre ajuste de software, SSD, RAM ou avaliação térmica.",
    },
    source: {
      url: "https://support.microsoft.com/pt-br/windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows",
      label: "Microsoft Support — desempenho do PC",
    },
  },
  "wifi-instavel": {
    title: "Isole a camada que perde conexão",
    stop: "Em rede empresarial ou gerenciada, não desconecte uplinks, altere canais, credenciais ou reinicie equipamentos compartilhados sem autorização.",
    checks: [
      {
        title: "Mesmo dispositivo, dois pontos",
        check: "Compare a mesma tarefa perto do roteador e no local afetado, em condições semelhantes.",
        meaning: "Uma diferença repetível sugere cobertura ou interferência; se ambos falham, compare outro aparelho antes de atribuir a causa ao provedor.",
      },
      {
        title: "Rede sem fio versus cabo",
        check: "Se houver porta Ethernet e autorização, compare uma conexão cabeada no mesmo roteador, sem desconectar a entrada do provedor.",
        meaning: "Cabo estável e Wi-Fi instável orientam investigação da distribuição sem fio. Falha nos dois exige examinar roteador, link e dispositivo.",
        photo: {
          src: "/blog/computador-nao-conecta-na-internet-por-cabo.jpg",
          srcSet: "/blog/computador-nao-conecta-na-internet-por-cabo-768.webp 768w, /blog/computador-nao-conecta-na-internet-por-cabo.webp 1200w",
          alt: "Porta Ethernet RJ-45 na lateral de um notebook Lenovo",
          width: 1200,
          height: 630,
          caption: "A porta Ethernet permite testar a rede por cabo. Esta foto mostra um notebook de referência; modelos atuais podem não ter essa porta e exigir adaptador compatível. Não force o conector em uma porta diferente.",
          credit: "Pittigrilli / Zinnmann (Wikimedia Commons)",
          source: "https://commons.wikimedia.org/wiki/File:RJ-45_Ethernet_socket_on_Lenovo_T410_Laptop.jpg",
          license: "CC BY-SA 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
        },
      },
    ],
    next: {
      to: "/ferramentas/roteiro-wifi-instavel",
      label: "Roteiro Wi-Fi instável",
      explanation: "Registre os resultados por dispositivo, posição e horário antes de considerar trocar roteador ou plano.",
    },
    source: {
      url: "https://www.fcc.gov/home-network-tips",
      label: "FCC — comparação de desempenho da rede doméstica",
    },
  },
  "impressora-nao-imprime": {
    title: "Impressora offline: separe equipamento, conexão e fila",
    stop: "Se várias estações compartilham a impressora, não apague filas alheias, reinicie o servidor ou altere endereços de rede sem autorização. Se houver cheiro de queimado, desligue quando for seguro.",
    checks: [
      {
        title: "Teste pelo painel",
        check: "Se o modelo oferecer uma página de teste interna, execute-a seguindo o manual.",
        meaning: "Uma página normal indica que o mecanismo funcionou naquele teste, não que a comunicação com o computador esteja correta.",
      },
      {
        title: "Conectividade e fila",
        check: "Compare a conexão indicada no painel com a fila selecionada no computador; em uma fila TCP/IP, confira se o endereço corresponde ao exibido na impressora.",
        meaning: "Endereços divergentes, fila duplicada ou conexão ausente orientam investigações distintas. Não instale drivers ao acaso.",
      },
      {
        title: "Teste funcional",
        check: "Envie uma única página simples para a fila correta, sem cancelar trabalhos de outros usuários.",
        meaning: "Se funcionar, confirme que a fila continua disponível. Se não, registre o estado e o erro antes de alterar driver ou configuração.",
      },
    ],
    next: {
      to: "/equipamentos/impressora",
      label: "Entenda os tipos de impressora",
      explanation: "Compare os sintomas físicos e de comunicação conforme o equipamento; o teste pelo painel não substitui avaliação quando a falha persiste.",
    },
    source: {
      url: "https://support.microsoft.com/pt-br/windows/hardware/printer/fix-printer-connection-and-printing-problems-in-windows",
      label: "Microsoft Support — conexão e impressão",
    },
  },
};

export function AppliedKnowledge({ slug }: { slug: string }) {
  const material = Object.hasOwn(KNOWLEDGE, slug) ? KNOWLEDGE[slug] : undefined;
  if (!material) return null;

  return (
    <section
      aria-labelledby="conhecimento-aplicado"
      className="my-12 scroll-mt-24 space-y-5"
    >
      <h2 id="conhecimento-aplicado" className="text-2xl font-bold text-foreground">
        {material.title}
      </h2>
      <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-foreground">
        <strong>Quando parar:</strong> {material.stop}
      </p>
      <ol className="space-y-4">
        {material.checks.map((step) => (
          <li key={step.title} className="rounded-xl border border-border bg-card p-4">
            <h3 className="font-semibold text-foreground">{step.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{step.check}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              <strong>O que o resultado significa:</strong> {step.meaning}
            </p>
            {step.photo && <ContextualRealImage photo={step.photo} />}
          </li>
        ))}
      </ol>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {material.next.explanation}{" "}
        <Link to={material.next.to} className="font-medium text-accent underline">
          {material.next.label}
        </Link>
        .
      </p>
      <p className="text-xs text-muted-foreground">
        Referência técnica:{" "}
        <a href={material.source.url} className="underline" rel="noopener noreferrer">
          {material.source.label}
        </a>
      </p>
    </section>
  );
}
