#!/usr/bin/env python3
"""Read-only directed commercial graph from an existing SSR snapshot.

Run after the existing local gates: python3 scripts/report-local-commercial-graph.py dist
Produces JSON (stdout), does not modify policies, routes or snapshots.
"""
import json
import sys
from collections import Counter, deque
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

root = Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
policy = json.loads(Path("src/lib/localIndexPolicy.json").read_text())
manifest = json.loads((root / "ssr-snapshot-manifest.json").read_text())["rotas"]
declared = {e["path"]: e for e in policy["entities"]}
city_services = {p for p, e in declared.items() if e["family"] == "SERVICO_CIDADE"}
neighborhoods = {"/bairros/" + e["slug"] for e in policy["bairrosAncora"]}
modality = {"/atendimento-domicilio", "/atendimento-remoto", "/coleta-e-entrega"}
pj = ["/servicos/suporte-tecnico-empresarial/curitiba", "/servicos/suporte-empresas/curitiba"]
hosts = {"otecnicodeinformatica.com.br", "www.otecnicodeinformatica.com.br"}

def role(path):
    if path in ("/", "/areas-atendidas", "/empresa-de-ti-curitiba"):
        return "entidade"
    if path in neighborhoods or path.startswith("/bairros/"):
        return "bairro"
    if path.startswith("/tecnico-informatica-"):
        return "municipio"
    if path in modality:
        return "modalidade"
    if path == "/problemas" or path.startswith("/problemas/") or path.startswith("/arrumar-pc"):
        return "problema"
    if path == "/servicos" or path.startswith("/servicos/") or path == "/conserto-impressora-curitiba":
        return "servico"
    if path in ("/como-funciona", "/diagnostico-tecnico", "/diagnostico-360", "/precos-e-politicas", "/contato", "/funil-indisponivel"):
        return "orientacao"
    return None

class Main(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_main = False
        self.links = []
        self.ctas = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "main":
            self.in_main = True
        if not self.in_main:
            return
        if a.get("data-wa-funnel") == "required":
            self.ctas.append({k: v for k, v in a.items() if k.startswith("data-ai-entry-") or k in ("data-cta-location", "href")})
        if tag == "a" and a.get("href"):
            href = urlsplit(a["href"])
            if (not href.netloc or href.netloc in hosts) and href.path.startswith("/"):
                self.links.append(href.path.rstrip("/") or "/")
    def handle_endtag(self, tag):
        if tag == "main":
            self.in_main = False

nodes = {}
edges = []
incoming = {p: [] for p in pj}
for path in sorted(manifest):
    if not role(path):
        continue
    record = manifest[path]
    if record["status"] != 200:
        continue
    file = root / path.lstrip("/") / "index.html"
    parser = Main()
    parser.feed(file.read_text())
    counts = Counter(parser.links)
    nodes[path] = {"role": role(path), "status": record["status"], "cta": parser.ctas}
    for dest, count in sorted(counts.items()):
        if dest in incoming and path != dest:
            incoming[dest].append({"source": path, "occurrences": count})
        if role(dest) and dest != path:
            edges.append({"source": path, "target": dest, "occurrences": count})
    if parser.ctas:
        edges.append({"source": path, "target": "@triagem", "occurrences": len(parser.ctas)})
nodes["@triagem"] = {"role": "contratacao", "note": "entrada no funil, não contratação concluída"}
adj = {p: [] for p in nodes}
for edge in edges:
    if edge["target"] in nodes:
        adj[edge["source"]].append(edge["target"])
def distances(source):
    result = {source: 0}
    queue = deque([source])
    while queue:
        current = queue.popleft()
        for target in adj.get(current, []):
            if target not in result:
                result[target] = result[current] + 1
                queue.append(target)
    return result

# The policy enumerates all 69 indexable service×city routes.
# Any other two-segment service path must not be offered as a priority target.
commercial_edges = [e for e in edges if e["source"] in city_services and e["target"].startswith("/servicos/") and e["target"].count("/") == 3]
excluded = [e for e in commercial_edges if e["target"] not in city_services]
home = distances("/")
summary = {
    "nodes": len(nodes), "directed_edges": len(edges),
    "service_city_sources": len(city_services & nodes.keys()),
    "anchor_neighborhood_sources": len(neighborhoods & nodes.keys()),
    "service_city_to_service_city_occurrences": sum(e["occurrences"] for e in commercial_edges),
    "service_city_repeated_occurrences": sum(e["occurrences"] - 1 for e in commercial_edges),
    "non_priority_two_segment_service_targets": len({e["target"] for e in excluded}),
    "non_priority_two_segment_service_occurrences": sum(e["occurrences"] for e in excluded),
    "non_priority_links": excluded,
    "service_city_home_distance": dict(sorted(Counter(str(home.get(p, "unreachable")) for p in city_services).items())),
    "unreachable_service_city": sorted(p for p in city_services if p not in home),
    "role_counts": dict(Counter(n["role"] for n in nodes.values())),
    "unreachable_anchor_neighborhoods": sorted(p for p in neighborhoods if p not in home),
    "service_city_without_cta": sorted(p for p in city_services if not nodes.get(p, {}).get("cta")),
    "pj_inbound": {p: {"sources": len(v), "occurrences": sum(x["occurrences"] for x in v), "details": v} for p, v in incoming.items()},
}
print(json.dumps({"summary": summary, "nodes": nodes, "edges": edges}, ensure_ascii=False, indent=2))
