import ProfileNode from './ProfileNode';
import Navigation from './Navigation';

const Sidebar = () => {
  return (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-8">
        <ProfileNode />
        <Navigation />
      </div>
      
      {/* Footer / Theme Toggle placeholder */}
      <div className="pt-4 border-t border-border-subtle">
        <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest text-center">INTLEQ System v1.0</p>
      </div>
    </div>
  );
};

export default Sidebar;
