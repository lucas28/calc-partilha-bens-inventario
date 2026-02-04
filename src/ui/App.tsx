import React, { useMemo, useState } from 'react';
import { ScenarioForm } from './components/ScenarioForm';
import { HeirsEditor } from './components/HeirsEditor';
import { AssetsEditor } from './components/AssetsEditor';
import { Outputs } from './components/Outputs';
import { Asset, CollationItem, DebtOrCost, HeirNode, Scenario } from '@domain/types';
import { calculate } from '@logic/rules';

export function App() {
  const [scenario, setScenario] = useState<Scenario>({
    dateOfDeath: new Date().toISOString().slice(0, 10),
    maritalRegime: null,
    hasWill: false,
    spouseCompetesInPartialWithoutParticulars: true,
    uf: 'SP',
    itcmdRate: 4
  });

  const [heirs, setHeirs] = useState<HeirNode[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [debts, setDebts] = useState<DebtOrCost[]>([]);
  const [costs, setCosts] = useState<DebtOrCost[]>([]);
  const [collation, setCollation] = useState<CollationItem[]>([]);

  const input = useMemo(() => ({
    scenario,
    heirs,
    assets,
    debts,
    costs,
    collation
  }), [scenario, heirs, assets, debts, costs, collation]);

  const example = () => {
    // Exemplo dado: 1 milhão; comunhão parcial; 2 filhos vivos e 2 netos do filho pré-morto.
    const conjuge: HeirNode = { id: crypto.randomUUID(), name: 'Cônjuge', relation: 'conjuge' };
    const filho1: HeirNode = { id: crypto.randomUUID(), name: 'Filho A', relation: 'descendente' };
    const filho2Pre: HeirNode = { id: crypto.randomUUID(), name: 'Filho B (pré-morto)', relation: 'descendente', predeceased: true, representedBy: [] };
    const neto1: HeirNode = { id: crypto.randomUUID(), name: 'Neto 1', relation: 'descendente', degree: 2 };
    const neto2: HeirNode = { id: crypto.randomUUID(), name: 'Neto 2', relation: 'descendente', degree: 2 };
    filho2Pre.representedBy = [neto1.id, neto2.id];

    setScenario(s => ({
      ...s,
      maritalRegime: 'comunhao_parcial',
      hasWill: false,
      spouseCompetesInPartialWithoutParticulars: true // para bater com o exemplo fornecido
    }));
    setHeirs([conjuge, filho1, filho2Pre, neto1, neto2]);
    setAssets([{ id: crypto.randomUUID(), description: 'Patrimônio Comum', value: 1_000_000, kind: 'comum' }]);
    setDebts([]);
    setCosts([]);
    setCollation([]);
  };

  const result = calculate(input);
  const formatBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: 16 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Calculadora de Partilha – Inventário</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={example}>Carregar Exemplo</button>
          <button onClick={() => {
            setHeirs([]); setAssets([]); setDebts([]); setCosts([]); setCollation([]);
          }}>Limpar Dados</button>
        </div>
      </header>

      <ScenarioForm value={scenario} onChange={setScenario} />
      <HeirsEditor heirs={heirs} onChange={setHeirs} />
      <AssetsEditor
        assets={assets}
        debts={debts}
        costs={costs}
        collation={collation}
        onAssetsChange={setAssets}
        onDebtsChange={setDebts}
        onCostsChange={setCosts}
        onCollationChange={setCollation}
      />

      <Outputs input={input} />

      <footer style={{ marginTop: 24, fontSize: 12, color: '#6b7280' }}>
        <div>Monte do falecido após meação: {formatBRL(result.grossEstateAfterMecao)} | Herança líquida: {formatBRL(result.netInheritance)}</div>
      </footer>
    </div>
  );
}

