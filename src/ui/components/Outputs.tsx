import React, { useMemo } from 'react';
import { Allocation, CalculationInput } from '@domain/types';
import { calculate } from '@logic/rules';
import { applyITCMD } from '@utils/itcmd';

interface Props {
  input: CalculationInput;
}

export function Outputs({ input }: Props) {
  const result = useMemo(() => calculate(input), [input]);
  const withTaxes = useMemo(() => applyITCMD(result.allocations, { ratePercent: input.scenario.itcmdRate }), [result.allocations, input.scenario.itcmdRate]);

  const totalPercent = withTaxes.reduce((acc, a) => acc + a.percent, 0);
  const formatBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const draftText = makeDraftText(input, result, withTaxes);

  return (
    <section style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: 8, marginBottom: 16 }}>
      <h3 style={{ margin: 0, marginBottom: 12 }}>Resultados</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <b>Quadro Resumo</b>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 6 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb', padding: 6 }}>Herdeiro</th>
                <th style={{ textAlign: 'right', borderBottom: '1px solid #e5e7eb', padding: 6 }}>%</th>
                <th style={{ textAlign: 'right', borderBottom: '1px solid #e5e7eb', padding: 6 }}>Valor (R$)</th>
                <th style={{ textAlign: 'right', borderBottom: '1px solid #e5e7eb', padding: 6 }}>ITCMD (R$)</th>
              </tr>
            </thead>
            <tbody>
              {withTaxes.map(a => (
                <tr key={a.heirId}>
                  <td style={{ padding: 6 }}>{a.heirName}</td>
                  <td style={{ padding: 6, textAlign: 'right' }}>{a.percent.toFixed(4)}%</td>
                  <td style={{ padding: 6, textAlign: 'right' }}>{formatBRL(a.value)}</td>
                  <td style={{ padding: 6, textAlign: 'right' }}>{formatBRL(a.itcmd ?? 0)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td style={{ padding: 6, fontWeight: 600 }}>Totais</td>
                <td style={{ padding: 6, textAlign: 'right', fontWeight: 600 }}>{totalPercent.toFixed(4)}%</td>
                <td style={{ padding: 6, textAlign: 'right', fontWeight: 600 }}>{formatBRL(withTaxes.reduce((acc, a) => acc + a.value, 0))}</td>
                <td style={{ padding: 6, textAlign: 'right', fontWeight: 600 }}>{formatBRL(withTaxes.reduce((acc, a) => acc + (a.itcmd ?? 0), 0))}</td>
              </tr>
            </tfoot>
          </table>
          <div style={{ marginTop: 12, fontSize: 14 }}>
            <div><b>Meação do cônjuge/companheiro:</b> {formatBRL(result.spouseMecao)}</div>
            <div><b>Monte do falecido após meação:</b> {formatBRL(result.grossEstateAfterMecao)}</div>
            <div><b>Abatimentos (dívidas/custas):</b> {formatBRL(result.debtsAndCosts)}</div>
            <div><b>Herança líquida:</b> {formatBRL(result.netInheritance)}</div>
            <div><b>Colação (soma):</b> {formatBRL(result.collationSum)}</div>
          </div>
        </div>
        <div>
          <b>Esboço de Partilha (copiar e colar na petição)</b>
          <textarea
            readOnly
            value={draftText}
            style={{ width: '100%', minHeight: 280, marginTop: 6, padding: 8, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace' }}
          />
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <b>Árvore Genealógica (simplificada)</b>
        <div style={{ marginTop: 6, padding: 12, background: '#fafafa', border: '1px dashed #d1d5db', borderRadius: 8 }}>
          <Tree allocations={withTaxes} />
        </div>
      </div>
    </section>
  );
}

function Tree({ allocations }: { allocations: Allocation[] }) {
  // Render simples por lista; produção pode usar um grafo/árvore visual
  return (
    <ul style={{ margin: 0, paddingLeft: 16 }}>
      {allocations.map(a => (
        <li key={a.heirId}>
          {a.heirName} — {a.percent.toFixed(4)}%
        </li>
      ))}
    </ul>
  );
}

function makeDraftText(input: CalculationInput, result: ReturnType<typeof calculate>, allocations: Allocation[]): string {
  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const lines: string[] = [];
  lines.push('ESBOÇO DE PARTILHA (Art. 653, CPC) — Inventário/Arrolamento');
  lines.push('');
  lines.push(`Data do óbito: ${input.scenario.dateOfDeath}`);
  lines.push(`Regime de bens: ${input.scenario.maritalRegime ?? 'N/D'}`);
  lines.push(`Testamento: ${input.scenario.hasWill ? 'Sim' : 'Não'} — Legítima resguardada conforme CC/2002`);
  lines.push('');
  lines.push(`Meação do cônjuge/companheiro: ${fmt(result.spouseMecao)}`);
  lines.push(`Monte-mor do falecido após meação: ${fmt(result.grossEstateAfterMecao)}`);
  lines.push(`Dívidas e custas: ${fmt(result.debtsAndCosts)}`);
  lines.push(`Herança líquida: ${fmt(result.netInheritance)}`);
  lines.push(`Colação (soma): ${fmt(result.collationSum)}`);
  lines.push('');
  lines.push('Quinhões propostos (Art. 1.829, CC; Arts. 1.851-1.856, CC; Art. 1.832, CC):');
  for (const a of allocations) {
    lines.push(`- ${a.heirName}: ${a.percent.toFixed(4)}% = ${fmt(a.value)}${a.itcmd ? ` (ITCMD estimado: ${fmt(a.itcmd)})` : ''}`);
  }
  lines.push('');
  lines.push('Fundamentação legal:');
  lines.push('- Ordem de Vocação Hereditária (Art. 1.829, CC)');
  lines.push('- Direito de Representação (Arts. 1.851 a 1.856, CC)');
  lines.push('- Concorrência do Cônjuge e Reserva de 1/4 (Art. 1.832, CC)');
  lines.push('- Regimes de Bens (Arts. 1.639 a 1.688, CC)');
  lines.push('- Colação (Arts. 2.002 a 2.012, CC)');
  lines.push('- CPC (Lei 13.105/2015), Arts. 611, 653, 664 e 665');
  lines.push('- Inventário Extrajudicial (Lei 11.441/2007) e Resolução 35 do CNJ');
  lines.push('- ITCMD (CF, art. 155, I) — alíquota estadual aplicada conforme informado');
  lines.push('- Tema 809 do STF — equiparação do companheiro ao cônjuge para fins sucessórios');
  return lines.join('\n');
}

