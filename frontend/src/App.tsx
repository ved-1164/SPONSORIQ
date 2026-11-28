import React, { useState, useEffect } from 'react';
import api from './api/client';
import { Sidebar } from './components/Navigation/Sidebar';
import { Header } from './components/Navigation/Header';
import { VisualCommandCenter } from './components/CommandCenter/VisualCommandCenter';
import { BrandList } from './components/Brands/BrandList';
import { BrandDrawer } from './components/Brands/BrandDrawer';
import { CampaignGrid } from './components/Campaigns/CampaignGrid';
import { KanbanBoard } from './components/Pipeline/KanbanBoard';
import { WhatIfSimulator } from './components/Simulator/WhatIfSimulator';
import { PaymentTracker } from './components/Collections/PaymentTracker';
import { TaskManager } from './components/Tasks/TaskManager';
import { CopilotDrawer } from './components/Agent/CopilotDrawer';
import { BrandScore, CampaignMetric, PipelineData } from './types';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('command');
  const [copilotOpen, setCopilotOpen] = useState<boolean>(false);
  const [copilotPrompt, setCopilotPrompt] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Selected brand for 360 drawer
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);

  // Core Data States
  const [visualData, setVisualData] = useState<any>(null);
  const [brands, setBrands] = useState<BrandScore[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignMetric[]>([]);
  const [pipeline, setPipeline] = useState<PipelineData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchAllData = async () => {
    try {
      const [visRes, brandsRes, campsRes, pipeRes] = await Promise.all([
        api.get('/visual-analytics'),
        api.get('/brands?limit=180'),
        api.get('/campaigns'),
        api.get('/opportunities/pipeline')
      ]);

      setVisualData(visRes.data);
      setBrands(brandsRes.data);
      setCampaigns(campsRes.data);
      setPipeline(pipeRes.data);
    } catch (err) {
      console.error('Failed to fetch initial application telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleOpenCopilot = (prompt?: string) => {
    if (prompt) {
      setCopilotPrompt(prompt);
    }
    setCopilotOpen(true);
  };

  const handleSelectBrand = (brandId: string) => {
    setSelectedBrandId(brandId);
  };

  const tabTitles: Record<string, string> = {
    command: 'Sponsorship Growth Command Center',
    brands: 'Brand Intelligence & Prioritization Engine',
    campaigns: 'Sponsor Acquisition Campaigns',
    pipeline: 'Commercial Deal Pipeline (Kanban)',
    simulator: 'What-If Revenue & Deal Loss Simulator',
    collections: 'Pre-Event Payment & Cash Collections',
    tasks: 'Team Task Execution & Follow-ups'
  };

  return (
    <div className="bg-[#8F9BB3] p-2 sm:p-4 md:p-6 lg:p-8 min-h-screen text-twisty-ink font-sans flex justify-center items-start selection:bg-twisty-coral/20 selection:text-twisty-coral">
      {/* Twisty Main Rounded Canvas Container */}
      <div className="w-full max-w-[1560px] bg-twisty-canvas rounded-[28px] sm:rounded-[36px] shadow-2xl border border-white/60 overflow-hidden flex flex-col min-h-[calc(100vh-3rem)]">
        
        {/* Twisty Top Navigation Bar */}
        <Header
          currentTab={currentTab}
          onSelectTab={(tab) => {
            setCurrentTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenCopilot={() => handleOpenCopilot()}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Main Content Body */}
        <main className="p-4 sm:p-6 md:p-8 flex-1 overflow-x-hidden">
          {currentTab === 'command' && (
            <VisualCommandCenter
              analyticsData={visualData}
              onSelectBrand={handleSelectBrand}
              onOpenCopilot={handleOpenCopilot}
              onNavigateTab={(tab) => {
                setCurrentTab(tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {currentTab === 'brands' && (
            <BrandList
              brands={brands}
              onSelectBrand={handleSelectBrand}
              selectedBrandId={selectedBrandId || undefined}
            />
          )}

          {currentTab === 'campaigns' && (
            <CampaignGrid
              campaigns={campaigns}
              onOpenCopilot={handleOpenCopilot}
            />
          )}

          {currentTab === 'pipeline' && pipeline && (
            <KanbanBoard
              pipeline={pipeline}
              onRefreshPipeline={fetchAllData}
              onOpenCopilot={handleOpenCopilot}
            />
          )}

          {currentTab === 'simulator' && (
            <WhatIfSimulator
              onOpenCopilot={handleOpenCopilot}
            />
          )}

          {currentTab === 'collections' && (
            <PaymentTracker
              onOpenCopilot={handleOpenCopilot}
            />
          )}

          {currentTab === 'tasks' && (
            <TaskManager
              onOpenCopilot={handleOpenCopilot}
            />
          )}
        </main>
      </div>

      {/* 360-Degree Brand Intelligence Drawer */}
      <BrandDrawer
        brandId={selectedBrandId}
        onClose={() => setSelectedBrandId(null)}
        onOpenCopilotWithBrand={(name) => {
          setSelectedBrandId(null);
          handleOpenCopilot(`Analyze sponsorship opportunity and recommend next action for ${name}`);
        }}
        onCreateTaskForBrand={(id, name) => {
          setSelectedBrandId(null);
          setCurrentTab('tasks');
        }}
      />

      {/* Groq AI Growth Analyst & Copilot Drawer */}
      <CopilotDrawer
        isOpen={copilotOpen}
        onClose={() => {
          setCopilotOpen(false);
          setCopilotPrompt('');
        }}
        initialPrompt={copilotPrompt}
      />
    </div>
  );
};

export default App;
