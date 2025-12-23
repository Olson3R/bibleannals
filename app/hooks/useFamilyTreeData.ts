import { useMemo } from 'react';
import type { BiblicalPerson } from '../types/biblical';
import { transformToFamilyTree } from '../utils/genealogy-transformer';

export function useFamilyTreeData(
  persons: BiblicalPerson[],
  focusPersonId?: string
) {
  const treeData = useMemo(() => {
    return transformToFamilyTree(persons, focusPersonId);
  }, [persons, focusPersonId]);
  
  return treeData;
}