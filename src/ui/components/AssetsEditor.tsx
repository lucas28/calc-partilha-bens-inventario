import React from 'react';
import { Asset, CollationItem, DebtOrCost } from '@domain/types';

interface Props {
  assets: Asset[];
  debts: DebtOrCost[];
  costs: DebtOrCost[];
  collation: CollationItem[];
  onAssetsChange: (next: Asset[]) => void;
  onDebtsChange: (next: DebtOrCost[]) => void;
  onCostsChange: (next: DebtOrCost[]) => void;
  onCollationChange: (next: CollationItem[]) => void;
}

export function AssetsEditor(props: Props) {
  const { assets, debts, costs, collation, onAssetsChange, onDebtsChange, onCostsChange, onCollationChange } = props;

  const addAsset = () => {
    const id = crypto.randomUUID();
    onAssetsChange([...assets, { id, description: 'Bem', value: 0, kind: 'comum' }]);
  };
  const updateAsset = (id: string, patch: Partial<Asset>) => {
    onAssetsChange(assets.map(a => a.id === id ? { ...a, ...patch } : a));
  };
  const removeAsset = (id: string) => onAssetsChange(assets.filter(a => a.id !== id));

  const addDebt = () => {
    const id = crypto.randomUUID();
    onDebtsChange([...debts, { id, description: 'Dívida', value: 0 }]);
  };
  const updateDebt = (id: string, patch: Partial<DebtOrCost>) =>
    onDebtsChange(debts.map(d => d.id === id ? { ...d, ...patch } : d));
  const removeDebt = (id: string) => onDebtsChange(debts.filter(d => d.id !== id));

  const addCost = () => {
    const id = crypto.randomUUID();
    onCostsChange([...costs, { id, description: 'Custa/Imposto', value: 0 }]);
  };
  const updateCost = (id: string, patch: Partial<DebtOrCost>) =>
    onCostsChange(costs.map(c => c.id === id ? { ...c, ...patch } : c));
  const removeCost = (id: string) => onCostsChange(costs.filter(c => c.id !== id));

  const addCollation = () => {
    const id = crypto.randomUUID();
    onCollationChange([...collation, { id, heirId: '', description: 'Doação sujeita à colação', value: 0 }]);
  };
  const updateCollation = (id: string, patch: Partial<CollationItem>) =>
    onCollationChange(collation.map(c => c.id === id ? { ...c, ...patch } : c));
  const removeCollation = (id: string) => onCollationChange(collation.filter(c => c.id !== id));

  return (
    <section style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: 8, marginBottom: 16 }}>
      <h3 style={{ margin: 0, marginBottom: 12 }}>Acervo Patrimonial</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
        <div>
          <b>Bens</b>
          <div style={{ marginTop: 6 }}>
            {assets.map(a => (
              <div key={a.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <input
                  value={a.description}
                  onChange={e => updateAsset(a.id, { description: e.target.value })}
                  style={{ padding: 8 }}
                />
                <input
                  type="number"
                  min={0}
                  value={a.value}
                  onChange={e => updateAsset(a.id, { value: Number(e.target.value || 0) })}
                  style={{ padding: 8 }}
                />
                <select
                  value={a.kind}
                  onChange={e => updateAsset(a.id, { kind: e.target.value as Asset['kind'] })}
                >
                  <option value="comum">Comum (meação 50%)</option>
                  <option value="particular_falecido">Particular do falecido (100% herança)</option>
                </select>
                <button onClick={() => removeAsset(a.id)}>Remover</button>
              </div>
            ))}
            <button onClick={addAsset}>Adicionar Bem</button>
          </div>
        </div>

        <div>
          <b>Dívidas</b>
          <div style={{ marginTop: 6 }}>
            {debts.map(d => (
              <div key={d.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <input
                  value={d.description}
                  onChange={e => updateDebt(d.id, { description: e.target.value })}
                  style={{ padding: 8 }}
                />
                <input
                  type="number"
                  min={0}
                  value={d.value}
                  onChange={e => updateDebt(d.id, { value: Number(e.target.value || 0) })}
                  style={{ padding: 8 }}
                />
                <button onClick={() => removeDebt(d.id)}>Remover</button>
              </div>
            ))}
            <button onClick={addDebt}>Adicionar Dívida</button>
          </div>
        </div>

        <div>
          <b>Custas/Impostos</b>
          <div style={{ marginTop: 6 }}>
            {costs.map(c => (
              <div key={c.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <input
                  value={c.description}
                  onChange={e => updateCost(c.id, { description: e.target.value })}
                  style={{ padding: 8 }}
                />
                <input
                  type="number"
                  min={0}
                  value={c.value}
                  onChange={e => updateCost(c.id, { value: Number(e.target.value || 0) })}
                  style={{ padding: 8 }}
                />
                <button onClick={() => removeCost(c.id)}>Remover</button>
              </div>
            ))}
            <button onClick={addCost}>Adicionar Custa/Imposto</button>
          </div>
        </div>

        <div>
          <b>Colação (doações em vida)</b>
          <div style={{ marginTop: 6 }}>
            {collation.map(c => (
              <div key={c.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <input
                  placeholder="ID do herdeiro"
                  value={c.heirId}
                  onChange={e => updateCollation(c.id, { heirId: e.target.value })}
                  style={{ padding: 8 }}
                />
                <input
                  value={c.description}
                  onChange={e => updateCollation(c.id, { description: e.target.value })}
                  style={{ padding: 8 }}
                />
                <input
                  type="number"
                  min={0}
                  value={c.value}
                  onChange={e => updateCollation(c.id, { value: Number(e.target.value || 0) })}
                  style={{ padding: 8 }}
                />
                <button onClick={() => removeCollation(c.id)}>Remover</button>
              </div>
            ))}
            <button onClick={addCollation}>Adicionar Colação</button>
          </div>
          <p style={{ fontSize: 12, color: '#6b7280', marginTop: 8 }}>
            Observação: informe o ID do herdeiro conforme listado nas seções acima para vincular a colação corretamente.
          </p>
        </div>
      </div>
    </section>
  );
}

