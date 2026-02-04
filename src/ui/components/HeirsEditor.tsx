import React, { useMemo } from 'react';
import { HeirNode } from '@domain/types';

interface Props {
  heirs: HeirNode[];
  onChange: (next: HeirNode[]) => void;
}

export function HeirsEditor({ heirs, onChange }: Props) {
  const spouse = useMemo(() => heirs.find(h => h.relation === 'conjuge' || h.relation === 'companheiro'), [heirs]);
  const descendants = heirs.filter(h => h.relation === 'descendente' && (!h.degree || h.degree === 1));
  const reps = heirs.filter(h => h.relation === 'descendente' && h.degree === 2);
  const ascendents = heirs.filter(h => h.relation === 'ascendente');
  const collaterals = heirs.filter(h => h.relation === 'colateral');

  const addHeir = (relation: HeirNode['relation'], degree?: number) => {
    const id = crypto.randomUUID();
    const name = relation === 'conjuge' ? 'Cônjuge' :
      relation === 'companheiro' ? 'Companheiro(a)' :
      relation === 'descendente' ? (degree === 2 ? 'Neto(a)' : 'Filho(a)') :
      relation === 'ascendente' ? (degree === 2 ? 'Avô/Avó' : 'Pai/Mãe') :
      'Colateral';
    onChange([...heirs, { id, name, relation, degree }]);
  };

  const updateHeir = (id: string, patch: Partial<HeirNode>) => {
    onChange(heirs.map(h => h.id === id ? { ...h, ...patch } : h));
  };

  const removeHeir = (id: string) => {
    onChange(heirs.filter(h => h.id !== id).map(h => ({
      ...h,
      representedBy: h.representedBy?.filter(r => r !== id)
    })));
  };

  return (
    <section style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: 8, marginBottom: 16 }}>
      <h3 style={{ margin: 0, marginBottom: 12 }}>Herdeiros</h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <div>
          <b>Cônjuge/Companheiro</b>
          <div>
            {spouse ? (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
                <input
                  value={spouse.name}
                  onChange={e => updateHeir(spouse.id, { name: e.target.value })}
                  style={{ flex: 1, padding: 8 }}
                />
                <button onClick={() => removeHeir(spouse.id)}>Remover</button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <button onClick={() => addHeir('conjuge')}>Adicionar Cônjuge</button>
                <button onClick={() => addHeir('companheiro')}>Adicionar Companheiro</button>
              </div>
            )}
          </div>
        </div>
        <div>
          <b>Descendentes (Filhos)</b>
          <div style={{ marginTop: 6 }}>
            {descendants.map(d => (
              <div key={d.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <input
                  value={d.name}
                  onChange={e => updateHeir(d.id, { name: e.target.value })}
                  style={{ padding: 8 }}
                />
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={Boolean(d.predeceased)}
                    onChange={e => updateHeir(d.id, { predeceased: e.target.checked })}
                  />
                  Pré-morto
                </label>
                <button onClick={() => updateHeir(d.id, { representedBy: [] })}>Zerar Represent.</button>
                <button onClick={() => removeHeir(d.id)}>Remover</button>
                <div style={{ gridColumn: '1 / -1', fontSize: 12, color: '#6b7280' }}>
                  Representantes:
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                    {reps
                      .filter(r => d.representedBy?.includes(r.id))
                      .map(r => (
                        <span key={r.id} style={{ background: '#f3f4f6', padding: '2px 6px', borderRadius: 4 }}>{r.name}</span>
                      ))}
                  </div>
                </div>
              </div>
            ))}
            <button onClick={() => addHeir('descendente', 1)}>Adicionar Filho(a)</button>
          </div>
        </div>
        <div>
          <b>Netos (para representação)</b>
          <div style={{ marginTop: 6 }}>
            {reps.map(r => (
              <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <input
                  value={r.name}
                  onChange={e => {
                    onChange(heirs.map(h => h.id === r.id ? { ...h, name: e.target.value } : h));
                  }}
                  style={{ padding: 8 }}
                />
                <button onClick={() => removeHeir(r.id)}>Remover</button>
                <div style={{ gridColumn: '1 / -1', fontSize: 12, color: '#374151' }}>
                  Vincular a qual filho pré-morto?
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                    {descendants.filter(d => d.predeceased).map(d => (
                      <button
                        key={d.id}
                        onClick={() => {
                          const cur = d.representedBy ?? [];
                          if (!cur.includes(r.id)) updateHeir(d.id, { representedBy: [...cur, r.id] });
                        }}
                      >
                        {d.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            <button onClick={() => addHeir('descendente', 2)}>Adicionar Neto(a)</button>
          </div>
        </div>
        <div>
          <b>Ascendentes</b>
          <div style={{ marginTop: 6 }}>
            {ascendents.map(a => (
              <div key={a.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <input
                  value={a.name}
                  onChange={e => updateHeir(a.id, { name: e.target.value })}
                  style={{ padding: 8 }}
                />
                <select
                  value={a.degree ?? 1}
                  onChange={e => updateHeir(a.id, { degree: Number(e.target.value) })}
                >
                  <option value={1}>1º grau (pais)</option>
                  <option value={2}>2º grau (avós)</option>
                </select>
                <button onClick={() => removeHeir(a.id)}>Remover</button>
              </div>
            ))}
            <button onClick={() => addHeir('ascendente', 1)}>Adicionar Pai/Mãe</button>
            <span> </span>
            <button onClick={() => addHeir('ascendente', 2)}>Adicionar Avô/Avó</button>
          </div>
        </div>
        <div>
          <b>Colaterais</b>
          <div style={{ marginTop: 6 }}>
            {collaterals.map(c => (
              <div key={c.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <input
                  value={c.name}
                  onChange={e => updateHeir(c.id, { name: e.target.value })}
                  style={{ padding: 8 }}
                />
                <button onClick={() => removeHeir(c.id)}>Remover</button>
              </div>
            ))}
            <button onClick={() => addHeir('colateral')}>Adicionar Colateral</button>
          </div>
        </div>
      </div>
    </section>
  );
}

