import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const AppLayout = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="h-screen w-full flex bg-bg-base text-text-main overflow-hidden font-sans">
      
      {/* The Collapsible Sidebar */}
      <div className={`${isCollapsed ? 'w-20' : 'w-[260px]'} shrink-0 h-full border-r border-border-subtle bg-bg-elevated/50 flex flex-col transition-all duration-300 relative z-20`}>
        <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      </div>

      {/* The Massive Fluid Central Canvas */}
      <div className="flex-1 flex flex-col h-full relative overflow-hidden bg-bg-elevated/20">
        
        {/* Subtle mesh background for the chat canvas */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent-primary/5 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="flex-1 relative z-10 flex flex-col overflow-hidden">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
