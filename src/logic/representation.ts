import { HeirNode } from '@domain/types';

export interface BranchShare {
  branchHeirIds: string[]; // ids do ramo (filho pré-morto e seus descendentes)
  baseShare: number;       // quota do ramo (antes de dividir entre representantes)
}

export function splitAmongRepresentatives(heirs: HeirNode[], branch: BranchShare): { heirId: string; share: number }[] {
  // Divide a base do ramo igualmente entre representantes (netos)
  const representatives = branch.branchHeirIds;
  if (representatives.length === 0) return [];
  const perCapita = branch.baseShare / representatives.length;
  return representatives.map(id => ({ heirId: id, share: perCapita }));
}

export function groupDescendantBranches(heirs: HeirNode[]): { headsAlive: HeirNode[]; branches: { predeceased: HeirNode; reps: HeirNode[] }[] } {
  const children = heirs.filter(h => h.relation === 'descendente' && (!h.degree || h.degree === 1));
  const headsAlive = children.filter(c => !c.predeceased);
  const branches = children
    .filter(c => c.predeceased)
    .map(pre => {
      const reps = heirs.filter(h => pre.representedBy?.includes(h.id));
      return { predeceased: pre, reps };
    });
  return { headsAlive, branches };
}

