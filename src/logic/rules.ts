import dayjs from 'dayjs';
import {
  Allocation,
  CalculationInput,
  CalculationResult,
  HeirNode,
  HeirRelation
} from '@domain/types';
import { calculateGrossEstateAfterMecao, calculateSpouseMecao, getParticularEstateValue } from './regime';
import { groupDescendantBranches, splitAmongRepresentatives } from './representation';

function isCC2002(dateOfDeath: string): boolean {
  // CC/2002 entrou em vigor em 11/01/2003
  return dayjs(dateOfDeath).isAfter(dayjs('2003-01-11')) || dayjs(dateOfDeath).isSame(dayjs('2003-01-11'));
}

function getSpouseHeir(heirs: HeirNode[]): HeirNode | undefined {
  return heirs.find(h => h.relation === 'conjuge' || h.relation === 'companheiro');
}

function filterByRelation(heirs: HeirNode[], relation: HeirRelation): HeirNode[] {
  return heirs.filter(h => h.relation === relation);
}

function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

export function calculate(input: CalculationInput): CalculationResult {
  const { scenario, heirs, assets, debts, costs, collation } = input;
  const cc2002 = isCC2002(scenario.dateOfDeath);

  // 1) Meação (Direito de Família)
  const spouse = getSpouseHeir(heirs);
  const spouseMecao = spouse ? calculateSpouseMecao(assets, scenario.maritalRegime) : 0;

  // 2) Monte do falecido após meação
  const grossEstateAfterMecao = calculateGrossEstateAfterMecao(assets, scenario.maritalRegime);

  // 3) Abatimentos (dívidas e custas)
  const abatimentos = sum(debts.map(d => d.value)) + sum(costs.map(c => c.value));
  const netInheritance = Math.max(0, grossEstateAfterMecao - abatimentos);

  // 4) Colação (arts. 2002 a 2012, CC)
  const collationSum = sum(collation.map(c => c.value));
  const baseColacionavel = netInheritance + collationSum;

  // 5) Vocação hereditária (art. 1.829, CC) e regras correlatas
  const descendants = filterByRelation(heirs, 'descendente');
  const ascendents = filterByRelation(heirs, 'ascendente');
  const collaterals = filterByRelation(heirs, 'colateral');
  const hasDesc = descendants.length > 0;
  const hasAsc = !hasDesc && ascendents.length > 0; // só conta se não há descendentes
  const hasSpouse = Boolean(spouse);

  const allocations: Allocation[] = [];
  const addAlloc = (heir: HeirNode, percent: number, base: number) => {
    allocations.push({
      heirId: heir.id,
      heirName: heir.name,
      percent,
      value: base * (percent / 100)
    });
  };

  // 5.1 Descendentes presentes
  if (hasDesc) {
    // Representação por estirpe (arts. 1851 a 1856, CC)
    const { headsAlive, branches } = groupDescendantBranches(heirs);
    // Número de "cabeças" = filhos vivos + ramos de filhos pré-mortos
    const headsCount = headsAlive.length + branches.length;
    if (headsCount === 0) {
      // descendentes existe mas todos pré-mortos sem representação efetiva
      // cai para ascendentes/cônjuge mais abaixo
    } else {
      // Concorrência do cônjuge com descendentes (art. 1.829, I e art. 1.832)
      let spouseCompetes = false;
      if (hasSpouse && cc2002) {
        const regime = scenario.maritalRegime;
        const hasParticulars = getParticularEstateValue(assets) > 0;
        switch (regime) {
          case 'comunhao_universal':
          case 'separacao_obrigatoria':
            spouseCompetes = false;
            break;
          case 'comunhao_parcial':
            spouseCompetes = hasParticulars || scenario.spouseCompetesInPartialWithoutParticulars === true;
            break;
          case 'participacao_final_aquestos':
          case 'separacao_total':
          case 'uniao_estavel':
            spouseCompetes = true;
            break;
          default:
            spouseCompetes = false;
        }
      }

      let base = netInheritance;
      // Reserva de 1/4 (art. 1.832, CC): se o cônjuge for ascendente dos demais herdeiros (filhos comuns)
      // ele tem direito a mínimo de 25% da herança.
      // Implementação: garantimos no final, se aplicável.
      let spouseMinQuarter = false;
      if (hasSpouse && cc2002 && spouseCompetes) {
        // Heurística simples: se todos descendentes forem de 1º grau e presumidamente comuns
        const allDegree1 = descendants.filter(d => !d.degree || d.degree === 1).length > 0;
        if (allDegree1) spouseMinQuarter = true;
      }

      if (spouseCompetes && spouse) {
        // Divide base entre (heads + 1 cônjuge) por cabeça/ramo
        const totalHeadsWithSpouse = headsCount + 1;
        const perHead = 100 / totalHeadsWithSpouse;

        // Cônjuge
        addAlloc(spouse, perHead, base);

        // Filhos vivos
        for (const h of headsAlive) {
          addAlloc(h, perHead, base);
        }
        // Ramos (filho pré-morto representado pelos netos)
        for (const br of branches) {
          const branchShare = perHead;
          const reps = splitAmongRepresentatives(heirs, {
            branchHeirIds: br.reps.map(r => r.id),
            baseShare: branchShare
          });
          for (const r of reps) {
            const heir = heirs.find(h => h.id === r.heirId)!;
            addAlloc(heir, r.share, base);
          }
        }

        // Garantia do mínimo de 1/4 ao cônjuge se aplicável
        if (spouseMinQuarter) {
          const spouseAlloc = allocations.find(a => a.heirId === spouse!.id)!;
          const minPercent = 25;
          if (spouseAlloc.percent < minPercent) {
            const delta = minPercent - spouseAlloc.percent;
            // Retira proporcionalmente dos descendentes
            const others = allocations.filter(a => a.heirId !== spouse!.id);
            const totalOthersPercent = others.reduce((acc, a) => acc + a.percent, 0);
            for (const o of others) {
              const reduceBy = (o.percent / totalOthersPercent) * delta;
              o.percent -= reduceBy;
              o.value = base * (o.percent / 100);
            }
            spouseAlloc.percent = minPercent;
            spouseAlloc.value = base * (spouseAlloc.percent / 100);
          }
        }
      } else {
        // Sem concorrência do cônjuge: divide apenas entre os descendentes por cabeça/ramo
        const perHead = 100 / headsCount;

        for (const h of headsAlive) addAlloc(h, perHead, base);
        for (const br of branches) {
          const reps = splitAmongRepresentatives(heirs, {
            branchHeirIds: br.reps.map(r => r.id),
            baseShare: perHead
          });
          for (const r of reps) {
            const heir = heirs.find(h => h.id === r.heirId)!;
            addAlloc(heir, r.share, base);
          }
        }
      }

      // Ajuste da colação: regra simplificada — o cálculo do percentual foi baseado em base colacionável.
      // Agora, compensamos os beneficiados por doações.
      if (collation.length > 0 && baseColacionavel > 0) {
        // Percentuais ficam os mesmos, valores ajustados para a herança líquida
        for (const a of allocations) {
          a.value = netInheritance * (a.percent / 100);
        }
        // Debita dos herdeiros que receberam doações
        for (const c of collation) {
          const target = allocations.find(a => a.heirId === c.heirId);
          if (target) {
            target.value = Math.max(0, target.value - c.value);
            // percent aproximado pós compensação
            target.percent = (target.value / netInheritance) * 100;
          }
        }
      }

      return {
        spouseMecao,
        grossEstateAfterMecao,
        debtsAndCosts: abatimentos,
        netInheritance,
        collationSum,
        allocations,
        debug: {
          cc2002,
          headsCount,
          spouseCompetes
        }
      };
    }
  }

  // 5.2 Ascendentes (se não há descendentes)
  if (hasAsc) {
    // Regra simplificada: pais (grau 1) preferem e recebem por cabeça
    const firstDegreeAsc = ascendents.filter(a => a.degree === 1 || a.degree === undefined);
    const hasFirstDegree = firstDegreeAsc.length > 0;
    const base = netInheritance;
    if (hasSpouse && spouse && cc2002) {
      // Cônjuge concorre com ascendentes (arts. 1836 e 1837, CC)
      if (hasFirstDegree) {
        // cônjuge 1/3, pais 2/3 por cabeça
        addAlloc(spouse, (1 / 3) * 100, base);
        const perAsc = (2 / 3) * 100 / firstDegreeAsc.length;
        for (const a of firstDegreeAsc) addAlloc(a, perAsc, base);
      } else {
        // ascendentes de grau maior: cônjuge 1/2, ascendentes 1/2 por cabeça
        const perAsc = 50 / ascendents.length;
        addAlloc(spouse, 50, base);
        for (const a of ascendents) addAlloc(a, perAsc, base);
      }
    } else {
      const perAsc = 100 / ascendents.length;
      for (const a of ascendents) addAlloc(a, perAsc, base);
    }

    return {
      spouseMecao,
      grossEstateAfterMecao,
      debtsAndCosts: abatimentos,
      netInheritance,
      collationSum,
      allocations
    };
  }

  // 5.3 Cônjuge/companheiro sozinho (na falta de descendentes e ascendentes)
  if (hasSpouse && spouse) {
    addAlloc(spouse, 100, netInheritance);
    return {
      spouseMecao,
      grossEstateAfterMecao,
      debtsAndCosts: abatimentos,
      netInheritance,
      collationSum,
      allocations
    };
  }

  // 5.4 Colaterais até 4º grau (regra simplificada, sem representação)
  if (collaterals.length > 0) {
    const base = netInheritance;
    const perCol = 100 / collaterals.length;
    for (const c of collaterals) addAlloc(c, perCol, base);
    return {
      spouseMecao,
      grossEstateAfterMecao,
      debtsAndCosts: abatimentos,
      netInheritance,
      collationSum,
      allocations
    };
  }

  // Sem herdeiros cadastrados: tudo permanece zero
  return {
    spouseMecao,
    grossEstateAfterMecao,
    debtsAndCosts: abatimentos,
    netInheritance,
    collationSum,
    allocations
  };
}

