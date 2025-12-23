'use client';

import type { BiblicalPerson } from '../../types/biblical';

interface PersonPreviewProps {
  person: BiblicalPerson;
  getPersonById?: (id: string) => BiblicalPerson | undefined;
}

export function PersonPreview({ person, getPersonById }: PersonPreviewProps) {
  const lifespan = person.birth_date && person.death_date
    ? `${person.birth_date} - ${person.death_date}`
    : person.birth_date || person.death_date || null;

  const parents = person.parents?.map(parentId => {
    const parent = getPersonById?.(parentId);
    return parent?.name || parentId;
  }).filter(Boolean);

  const spouses = person.spouses?.map(spouseId => {
    const spouse = getPersonById?.(spouseId);
    return spouse?.name || spouseId;
  }).filter(Boolean);

  return (
    <div className="p-4 max-w-sm">
      <h3 className="font-bold text-lg mb-2 text-gray-900 dark:text-gray-100">
        {person.name}
      </h3>
      
      {person.names && person.names.length > 0 && (
        <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
          Also known as: {person.names.slice(0, 2).map(n => n.name).join(', ')}
          {person.names.length > 2 && ` (+${person.names.length - 2} more)`}
        </div>
      )}

      {lifespan && (
        <div className="text-sm mb-2">
          <span className="font-semibold text-gray-700 dark:text-gray-300">Lived: </span>
          <span className="text-gray-600 dark:text-gray-400">{lifespan}</span>
        </div>
      )}

      {person.ethnicity && (
        <div className="text-sm mb-2">
          <span className="font-semibold text-gray-700 dark:text-gray-300">Ethnicity: </span>
          <span className="text-gray-600 dark:text-gray-400">{person.ethnicity}</span>
        </div>
      )}

      {parents && parents.length > 0 && (
        <div className="text-sm mb-2">
          <span className="font-semibold text-gray-700 dark:text-gray-300">Parents: </span>
          <span className="text-gray-600 dark:text-gray-400">{parents.join(', ')}</span>
        </div>
      )}

      {spouses && spouses.length > 0 && (
        <div className="text-sm mb-2">
          <span className="font-semibold text-gray-700 dark:text-gray-300">
            {spouses.length === 1 ? 'Spouse' : 'Spouses'}: 
          </span>
          <span className="text-gray-600 dark:text-gray-400 ml-1">{spouses.join(', ')}</span>
        </div>
      )}

      {person.references && person.references.length > 0 && (
        <div className="text-xs text-gray-500 dark:text-gray-500 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <span className="font-semibold">Reference: </span>
          {person.references[0]}
          {person.references.length > 1 && ` (+${person.references.length - 1} more)`}
        </div>
      )}

      <div className="text-xs text-blue-600 dark:text-blue-400 mt-2">
        Click for full details →
      </div>
    </div>
  );
}