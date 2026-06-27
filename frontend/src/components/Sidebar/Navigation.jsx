import { NavLink } from 'react-router-dom';
import { MessageSquare, Database } from 'lucide-react';

const Navigation = ({ isCollapsed }) => {
  const links = [
    { label: 'PLATFORM', items: [{ name: 'Chat', path: '/', icon: MessageSquare }] },
    { label: 'MANAGEMENT', items: [{ name: 'RAG Ingestion', path: '/admin', icon: Database }] }
  ];

  return (
    <nav className="space-y-6 mt-2">
      {links.map((section, idx) => (
        <div key={idx} className="flex flex-col gap-1">
          {!isCollapsed && (
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest px-3 mb-1">
              {section.label}
            </span>
          )}
          {section.items.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-bg-elevated text-text-main shadow-sm border border-border-subtle' 
                    : 'text-text-muted hover:text-text-main hover:bg-bg-elevated/50 border border-transparent'
                } ${isCollapsed ? 'justify-center' : 'justify-start'}`
              }
              title={isCollapsed ? link.name : undefined}
            >
              <link.icon size={18} className="shrink-0" />
              {!isCollapsed && <span className="text-sm font-medium">{link.name}</span>}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
};

export default Navigation;
