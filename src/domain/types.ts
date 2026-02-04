export type ISODateString = string; // e.g., "2026-02-04"

export type MaritalRegime =
  | 'comunhao_parcial'
  | 'comunhao_universal'
  | 'separacao_total'
  | 'separacao_obrigatoria'
  | 'participacao_final_aquestos'
  | 'uniao_estavel';

export interface Scenario {
  dateOfDeath: ISODateString;
  maritalRegime: MaritalRegime | null;
  hasWill: boolean;
  // Política de concorrência na comunhão parcial quando não há bens particulares.
  // Para atender ao exemplo solicitado, o padrão é true.
  spouseCompetesInPartialWithoutParticulars: boolean;
  // UF para ITCMD (opcional; taxa pode ser definida diretamente)
  uf?: string;
  itcmdRate?: number; // percentual, ex: 4 para 4%
}

export type HeirRelation =
  | 'descendente'
  | 'ascendente'
  | 'conjuge'
  | 'companheiro'
  | 'colateral';

export interface HeirNode {
  id: string;
  name: string;
  relation: HeirRelation;
  // Para descendentes: se pré-morto, os filhos (netos do falecido) o representam
  predeceased?: boolean;
  representedBy?: string[]; // ids dos representantes (netos)
  // Grau para ascendentes e colaterais (ex.: ascendente: 1=pais, 2=avos)
  degree?: number;
}

export type AssetKind = 'comum' | 'particular_falecido';

export interface Asset {
  id: string;
  description: string;
  value: number;
  kind: AssetKind;
}

export interface DebtOrCost {
  id: string;
  description: string;
  value: number;
}

export interface CollationItem {
  id: string;
  heirId: string; // quem recebeu em vida
  description: string;
  value: number;
}

export interface CalculationInput {
  scenario: Scenario;
  heirs: HeirNode[];
  assets: Asset[];
  debts: DebtOrCost[];
  costs: DebtOrCost[];
  collation: CollationItem[];
}

export interface Allocation {
  heirId: string;
  heirName: string;
  percent: number; // sobre a herança líquida (não inclui meação)
  value: number;   // em R$
  itcmd?: number;
}

export interface CalculationResult {
  spouseMecao: number; // valor reservado ao cônjuge/companheiro por meação (se houver)
  grossEstateAfterMecao: number; // quota do falecido antes de dívidas/custas
  debtsAndCosts: number; // total abatido
  netInheritance: number; // herança líquida (base de partilha)
  collationSum: number; // soma colacionável
  allocations: Allocation[];
  // Para outputs
  debug?: Record<string, unknown>;
}

