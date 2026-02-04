import { describe, it, expect } from 'vitest';
import { calculate } from '../src/logic/rules';
import { CalculationInput, HeirNode } from '../src/domain/types';

describe('Motor de regras - exemplo de complexidade', () => {
  it('Comunhão parcial, 1M comum, cônjuge + 1 filho vivo + 2 netos de filho pré-morto', () => {
    const conjuge: HeirNode = { id: 'c', name: 'Cônjuge', relation: 'conjuge' };
    const filhoVivo: HeirNode = { id: 'f1', name: 'Filho A', relation: 'descendente' };
    const filhoPre: HeirNode = { id: 'f2', name: 'Filho B (pré-morto)', relation: 'descendente', predeceased: true, representedBy: ['n1', 'n2'] };
    const neto1: HeirNode = { id: 'n1', name: 'Neto 1', relation: 'descendente', degree: 2 };
    const neto2: HeirNode = { id: 'n2', name: 'Neto 2', relation: 'descendente', degree: 2 };

    const input: CalculationInput = {
      scenario: {
        dateOfDeath: '2026-02-01',
        maritalRegime: 'comunhao_parcial',
        hasWill: false,
        spouseCompetesInPartialWithoutParticulars: true,
        uf: 'SP',
        itcmdRate: 4
      },
      heirs: [conjuge, filhoVivo, filhoPre, neto1, neto2],
      assets: [{ id: 'a1', description: 'Patrimônio Comum', value: 1_000_000, kind: 'comum' }],
      debts: [],
      costs: [],
      collation: []
    };

    const result = calculate(input);
    // 500k meação do cônjuge
    expect(result.spouseMecao).toBe(500_000);
    // 500k herança líquida (sem dívidas/custas)
    expect(result.netInheritance).toBe(500_000);
    // Concorrência: 3 "cabeças" (cônjuge, filho vivo, ramo do filho pré-morto)
    // Cada cabeça = 1/3 sobre 500k -> 166.666,66...
    const allocC = result.allocations.find(a => a.heirId === 'c')!;
    const allocF1 = result.allocations.find(a => a.heirId === 'f1')!;
    const allocN1 = result.allocations.find(a => a.heirId === 'n1')!;
    const allocN2 = result.allocations.find(a => a.heirId === 'n2')!;

    expect(allocC.value).toBeCloseTo(500_000 / 3, 0);
    expect(allocF1.value).toBeCloseTo(500_000 / 3, 0);
    // Netos dividem 1/3 do ramo: 1/6 cada
    expect(allocN1.value).toBeCloseTo(500_000 / 6, 0);
    expect(allocN2.value).toBeCloseTo(500_000 / 6, 0);
  });
});

