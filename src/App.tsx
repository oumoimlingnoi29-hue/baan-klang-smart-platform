import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import OfficerLogin from "./pages/OfficerLogin";
import DepartmentSelector from "./pages/DepartmentSelector";
import SecretaryWorkspace from "./pages/SecretaryWorkspace";
import WelfareWorkspace from "./pages/WelfareWorkspace";
import HealthWorkspace from "./pages/HealthWorkspace";
import EngineeringWorkspace from "./pages/EngineeringWorkspace";
import FinanceWorkspace from "./pages/FinanceWorkspace";
import EducationWorkspace from "./pages/EducationWorkspace";
import StrategyWorkspace from "./pages/StrategyWorkspace";
import SchoolWorkspace from "./pages/SchoolWorkspace";
import CitizenChat from "./pages/CitizenChat";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/officer/login" element={<OfficerLogin />} />
          <Route path="/officer/select-department" element={<DepartmentSelector />} />
          <Route path="/officer/workspace/secretary" element={<SecretaryWorkspace />} />
          <Route path="/officer/workspace/welfare" element={<WelfareWorkspace />} />
          <Route path="/officer/workspace/health" element={<HealthWorkspace />} />
          <Route path="/officer/workspace/engineering" element={<EngineeringWorkspace />} />
          <Route path="/officer/workspace/finance" element={<FinanceWorkspace />} />
          <Route path="/officer/workspace/education" element={<EducationWorkspace />} />
          <Route path="/officer/workspace/strategy" element={<StrategyWorkspace />} />
          <Route path="/officer/workspace/school" element={<SchoolWorkspace />} />
          <Route path="/citizen/chat" element={<CitizenChat />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
