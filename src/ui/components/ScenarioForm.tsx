import React from 'react';
import { Scenario } from '@domain/types';

interface Props {
  value: Scenario;
  onChange: (next: Scenario) => void;
}

export function ScenarioForm({ value, onChange }: Props) {
  return (
    <section style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: 8, marginBottom: 16 }}>
      <h3 style={{ margin: 0, marginBottom: 12 }}>Configuração do Cenário</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <label>
          <div>Data do óbito</div>
          <input
            type="date"
            value={value.dateOfDeath}
            onChange={e => onChange({ ...value, dateOfDeath: e.target.value })}
            style={{ width: '100%', padding: 8 }}
          />
        </label>
        <label>
          <div>Regime de Bens</div>
          <select
            value={value.maritalRegime ?? ''}
            onChange={e => onChange({ ...value, maritalRegime: (e.target.value || null) as any })}
            style={{ width: '100%', padding: 8 }}
          >
            <option value="">Selecione</option>
            <option value="comunhao_parcial">Comunhão Parcial</option>
            <option value="comunhao_universal">Comunhão Universal</option>
            <option value="separacao_total">Separação Total</option>
            <option value="separacao_obrigatoria">Separação Obrigatória</option>
            <option value="participacao_final_aquestos">Participação Final nos Aquestos</option>
            <option value="uniao_estavel">União Estável</option>
          </select>
        </label>
        <label>
          <div>Existe testamento?</div>
          <select
            value={value.hasWill ? '1' : '0'}
            onChange={e => onChange({ ...value, hasWill: e.target.value === '1' })}
            style={{ width: '100%', padding: 8 }}
          >
            <option value="0">Não</option>
            <option value="1">Sim</option>
          </select>
        </label>
        <label>
          <div>Concorrência do cônjuge na comunhão parcial sem bens particulares</div>
          <select
            value={value.spouseCompetesInPartialWithoutParticulars ? '1' : '0'}
            onChange={e => onChange({ ...value, spouseCompetesInPartialWithoutParticulars: e.target.value === '1' })}
            style={{ width: '100%', padding: 8 }}
          >
            <option value="1">Ativar (compatível com seu exemplo)</option>
            <option value="0">Desativar (interpretação restrita do art. 1.829, I)</option>
          </select>
        </label>
        <label>
          <div>UF (ITCMD)</div>
          <input
            type="text"
            placeholder="SP, RJ, MG..."
            value={value.uf ?? ''}
            onChange={e => onChange({ ...value, uf: e.target.value.toUpperCase() })}
            style={{ width: '100%', padding: 8 }}
          />
        </label>
        <label>
          <div>Alíquota ITCMD (%)</div>
          <input
            type="number"
            min={0}
            max={20}
            step={0.1}
            value={value.itcmdRate ?? 0}
            onChange={e => onChange({ ...value, itcmdRate: Number(e.target.value || 0) })}
            style={{ width: '100%', padding: 8 }}
          />
        </label>
      </div>
      <p style={{ fontSize: 12, color: '#6b7280', marginTop: 12 }}>
        Base normativa: CC/2002 (Lei 10.406/2002) — art. 1.829 (vocação), arts. 1.851-1.856 (representação), art. 1.832 (reserva de 1/4), arts. 1.639-1.688 (regimes de bens); CPC/2015; Lei 11.441/2007; Res. 35 CNJ; CF art. 155, I (ITCMD); Tema 809 STF (companheiro).
      </p>
    </section>
  );
}

