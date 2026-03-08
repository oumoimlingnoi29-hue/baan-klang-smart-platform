import { ReactNode, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, RefreshCw, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ToolItem {
  id: string;
  name: string;
  icon: React.ElementType;
  desc: string;
}

interface WorkspaceLayoutProps {
  departmentName: string;
  departmentSubtitle?: string;
  tools: ToolItem[];
  activeTool: string;
  onToolChange: (id: string) => void;
  children: ReactNode;
}

const WorkspaceLayout = ({
  departmentName,
  departmentSubtitle = "AI Workspace",
  tools,
  activeTool,
  onToolChange,
  children,
}: WorkspaceLayoutProps) => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-gov-surface">
      {/* Top Bar */}
      <div className="bg-gradient-hero shrink-0">
        <div className="max-w-screen-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden text-primary-foreground/70 hover:text-primary-foreground"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="w-8 h-8 rounded-lg bg-gov-gold flex items-center justify-center">
              <span className="text-xs font-bold text-primary">บก</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-primary-foreground font-bold text-sm">{departmentName}</h1>
              <p className="text-primary-foreground/60 text-xs">{departmentSubtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/officer/select-department")}
              className="text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">สลับกอง</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">ออก</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden max-w-screen-2xl mx-auto w-full">
        {/* Sidebar - Desktop */}
        <aside className="w-64 lg:w-72 bg-card border-r border-border shrink-0 overflow-y-auto hidden md:block">
          <div className="p-4">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              เครื่องมือ AI
            </h2>
            <nav className="space-y-1">
              {tools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => onToolChange(tool.id)}
                  className={`w-full text-left rounded-xl px-3 py-3 flex items-start gap-3 transition-all duration-200 cursor-pointer ${
                    activeTool === tool.id
                      ? "bg-accent text-accent-foreground shadow-card"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <tool.icon className="w-5 h-5 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{tool.name}</p>
                    <p className="text-xs opacity-70 truncate">{tool.desc}</p>
                  </div>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Mobile sidebar overlay */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            <div className="absolute inset-0 bg-foreground/20" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative w-72 bg-card shadow-elevated overflow-y-auto">
              <div className="p-4">
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  เครื่องมือ AI
                </h2>
                <nav className="space-y-1">
                  {tools.map((tool) => (
                    <button
                      key={tool.id}
                      onClick={() => {
                        onToolChange(tool.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left rounded-xl px-3 py-3 flex items-start gap-3 transition-all duration-200 cursor-pointer ${
                        activeTool === tool.id
                          ? "bg-accent text-accent-foreground shadow-card"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <tool.icon className="w-5 h-5 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{tool.name}</p>
                        <p className="text-xs opacity-70 truncate">{tool.desc}</p>
                      </div>
                    </button>
                  ))}
                </nav>
              </div>
            </div>
          </div>
        )}

        {/* Main content */}
        <main className="flex-1 flex flex-col min-w-0">{children}</main>
      </div>
    </div>
  );
};

export default WorkspaceLayout;
