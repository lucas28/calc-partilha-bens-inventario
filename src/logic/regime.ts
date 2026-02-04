import { Asset, MaritalRegime } from '@domain/types';

export function calculateSpouseMecao(assets: Asset[], regime: MaritalRegime | null): number {
  if (!regime) return 0;
  const commonAssets = assets.filter(a => a.kind === 'comum');
  const totalCommon = commonAssets.reduce((acc, a) => acc + a.value, 0);
  switch (regime) {
    case 'comunhao_parcial':
    case 'comunhao_universal':
    case 'participacao_final_aquestos':
    case 'uniao_estavel':
      return totalCommon * 0.5;
    case 'separacao_total':
    case 'separacao_obrigatoria':
      return 0;
    default:
      return 0;
  }
}

export function calculateGrossEstateAfterMecao(assets: Asset[], regime: MaritalRegime | null): number {
  const mecao = calculateSpouseMecao(assets, regime);
  const total = assets.reduce((acc, a) => acc + a.value, 0);
  return total - mecao;
}

export function getParticularEstateValue(assets: Asset[]): number {
  return assets.filter(a => a.kind === 'particular_falecido')
    .reduce((acc, a) => acc + a.value, 0);
}

