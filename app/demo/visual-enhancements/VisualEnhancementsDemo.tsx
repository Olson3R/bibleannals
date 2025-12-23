'use client';

import { useState } from 'react';
import { PersonCard } from '../../components/ui/PersonCard';
import { EventCard } from '../../components/ui/EventCard';
import { FamilyTree } from '../../components/genealogy/FamilyTree';
import { useFamilyTreeData } from '../../hooks/useFamilyTreeData';
import type { BiblicalPerson, BiblicalEvent, BiblicalRegion } from '../../types/biblical';

interface VisualEnhancementsDemoProps {
  persons: BiblicalPerson[];
  events: BiblicalEvent[];
  regions: BiblicalRegion[];
}

export function VisualEnhancementsDemo({ persons, events, regions }: VisualEnhancementsDemoProps) {
  const [selectedTab, setSelectedTab] = useState<'previews' | 'familyTree'>('previews');
  const [selectedPersonId, setSelectedPersonId] = useState<string>('ABRAHAM');
  
  const getPersonById = (id: string) => persons.find(p => p.id === id);
  const getLocationName = (locationId: string) => {
    const region = regions.find(r => r.id === locationId);
    return region ? region.name : locationId;
  };
  
  // Get Abraham's family for demo
  const abrahamFamily = persons.filter(p => 
    p.id === 'ABRAHAM' || 
    p.parents?.includes('ABRAHAM') || 
    p.id === 'TERAH' ||
    p.id === 'ISAAC' ||
    p.id === 'JACOB' ||
    p.parents?.includes('ISAAC') ||
    p.parents?.includes('JACOB') ||
    p.id === 'ISHMAEL' ||
    p.parents?.includes('TERAH')
  );
  
  console.log('Abraham family size:', abrahamFamily.length);
  console.log('Sample names:', abrahamFamily.slice(0, 5).map(p => p.name));
  
  const treeData = useFamilyTreeData(abrahamFamily, selectedPersonId);
  console.log('Tree data root IDs:', treeData.rootIds);
  console.log('Tree data nodes size:', treeData.nodes.size);
  
  // Debug node details
  if (treeData.nodes.size > 0) {
    console.log('First 5 nodes with parents:');
    Array.from(treeData.nodes.values()).slice(0, 5).forEach(node => {
      console.log(`  ${node.name}: parents=[${node.parents.join(',')}], children=[${node.children.join(',')}]`);
    });
    
    // Check which nodes have no parents
    const nodesWithoutParents = Array.from(treeData.nodes.values()).filter(node => node.parents.length === 0);
    console.log('Nodes without parents:', nodesWithoutParents.map(n => n.name));
  }
  
  // Sample events for demo
  const sampleEvents = events.slice(0, 5);
  const samplePersons = [
    persons.find(p => p.id === 'ABRAHAM'),
    persons.find(p => p.id === 'MOSES'),
    persons.find(p => p.id === 'DAVID'),
    persons.find(p => p.id === 'JESUS'),
    persons.find(p => p.id === 'PAUL'),
  ].filter(Boolean) as BiblicalPerson[];
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-gray-100">
          Visual Enhancements Demo
        </h1>
        
        <div className="mb-6">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setSelectedTab('previews')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === 'previews'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
                }`}
              >
                Hover Previews
              </button>
              <button
                onClick={() => setSelectedTab('familyTree')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === 'familyTree'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
                }`}
              >
                Family Tree
              </button>
            </nav>
          </div>
        </div>
        
        {selectedTab === 'previews' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
                Person Cards with Hover Previews
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Hover over any person card to see a preview of their information
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {samplePersons.map(person => (
                  <PersonCard
                    key={person.id}
                    person={person}
                    showDates={true}
                    enablePreview={true}
                    getPersonById={getPersonById}
                  />
                ))}
              </div>
            </div>
            
            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
                Event Cards with Hover Previews
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Hover over any event card to see a preview of the event details
              </p>
              <div className="space-y-3">
                {sampleEvents.map(event => (
                  <EventCard
                    key={event.id}
                    event={event}
                    showDescription={false}
                    enablePreview={true}
                    getPersonById={getPersonById}
                    getLocationName={getLocationName}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        
        {selectedTab === 'familyTree' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
                Interactive Family Tree
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Click nodes to select them, use + / - buttons to expand/collapse branches, drag to pan around the tree, scroll to zoom, and try different layouts
              </p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg" style={{ height: '600px' }}>
              <FamilyTree
                treeData={treeData}
                persons={abrahamFamily}
                onNodeClick={(person) => {
                  console.log('Selected person:', person);
                  setSelectedPersonId(person.id);
                }}
                className="h-full"
              />
            </div>
            
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <p>Family tree features:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Drag to pan around the tree</li>
                <li>Mouse wheel to zoom in/out</li>
                <li>Zoom controls with buttons</li>
                <li>Switch between vertical, horizontal, and radial layouts</li>
                <li>Toggle date display</li>
                <li>Expand/collapse family branches</li>
                <li>Spouse relationships shown with pink dashed lines</li>
                <li>Parent-child relationships shown with gray lines</li>
                <li>Mobile touch support for panning and zooming</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}