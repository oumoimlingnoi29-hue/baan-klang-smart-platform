import { useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  FileText,
  User,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface CaseItem {
  id: string;
  title: string;
  category: string;
  status: "new" | "in_progress" | "pending_approval" | "done";
  assignee: string;
  date: string;
  nextAction?: string;
}

const statusConfig = {
  new: { label: "ใหม่", color: "bg-gov-sky/10 text-gov-sky", icon: AlertCircle },
  in_progress: { label: "กำลังดำเนินการ", color: "bg-gov-orange/10 text-gov-orange", icon: Clock },
  pending_approval: { label: "รออนุมัติ", color: "bg-gov-gold/10 text-gov-gold", icon: Clock },
  done: { label: "เสร็จสิ้น", color: "bg-gov-green/10 text-gov-green", icon: CheckCircle2 },
};

const sampleCases: CaseItem[] = [
  {
    id: "WF-2568-0042",
    title: "ขอรับเบี้ยยังชีพผู้พิการ",
    category: "สวัสดิการผู้พิการ",
    status: "pending_approval",
    assignee: "จนท. สังคมสงเคราะห์",
    date: "10 ม.ค. 68",
    nextAction: "รอนายกเทศมนตรีอนุมัติ",
  },
  {
    id: "WF-2568-0041",
    title: "ร้องเรียนไม่ได้รับเบี้ยยังชีพ 2 เดือน",
    category: "เบี้ยยังชีพผู้สูงอายุ",
    status: "in_progress",
    assignee: "จนท. สังคมสงเคราะห์",
    date: "8 ม.ค. 68",
    nextAction: "ตรวจสอบสถานะการโอนเงิน",
  },
  {
    id: "WF-2568-0040",
    title: "ขอรับเงินสงเคราะห์ค่าจัดการศพ",
    category: "สงเคราะห์ค่าจัดการศพ",
    status: "done",
    assignee: "หน.กองสวัสดิการ",
    date: "5 ม.ค. 68",
  },
  {
    id: "WF-2568-0039",
    title: "ลงทะเบียนเด็กแรกเกิด",
    category: "เงินอุดหนุนเด็กแรกเกิด",
    status: "new",
    assignee: "ยังไม่มอบหมาย",
    date: "4 ม.ค. 68",
    nextAction: "ตรวจสอบเอกสารและคุณสมบัติ",
  },
];

interface CaseManagerProps {
  departmentId?: string;
}

const CaseManager = ({ departmentId = "welfare" }: CaseManagerProps) => {
  const [filter, setFilter] = useState<string>("all");
  const [selectedCase, setSelectedCase] = useState<CaseItem | null>(null);

  const filteredCases =
    filter === "all" ? sampleCases : sampleCases.filter((c) => c.status === filter);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-4 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-foreground">จัดการเคส / คำร้อง</h2>
            <p className="text-xs text-muted-foreground">ติดตามสถานะเรื่องร้องเรียนและคำร้องต่าง ๆ</p>
          </div>
          <Button variant="hero" size="sm">
            <Plus className="w-4 h-4 mr-1" /> สร้างเคสใหม่
          </Button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mt-4 overflow-x-auto">
          {[
            { id: "all", label: "ทั้งหมด", count: sampleCases.length },
            { id: "new", label: "ใหม่", count: sampleCases.filter((c) => c.status === "new").length },
            { id: "in_progress", label: "กำลังดำเนินการ", count: sampleCases.filter((c) => c.status === "in_progress").length },
            { id: "pending_approval", label: "รออนุมัติ", count: sampleCases.filter((c) => c.status === "pending_approval").length },
            { id: "done", label: "เสร็จสิ้น", count: sampleCases.filter((c) => c.status === "done").length },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                filter === f.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-accent"
              }`}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>
      </div>

      {/* Cases list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredCases.map((c, i) => {
          const status = statusConfig[c.status];
          const StatusIcon = status.icon;
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelectedCase(c)}
              className="bg-card rounded-xl p-4 shadow-card hover:shadow-elevated transition-all cursor-pointer border border-border"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-muted-foreground">{c.id}</span>
                    <span className={`text-xs rounded-full px-2.5 py-0.5 font-medium ${status.color}`}>
                      <StatusIcon className="w-3 h-3 inline mr-1" />
                      {status.label}
                    </span>
                  </div>
                  <h3 className="font-medium text-foreground text-sm">{c.title}</h3>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <FileText className="w-3 h-3" /> {c.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" /> {c.assignee}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {c.date}
                    </span>
                  </div>
                  {c.nextAction && (
                    <div className="mt-2 flex items-center gap-1 text-xs text-gov-orange">
                      <ChevronRight className="w-3 h-3" />
                      Next: {c.nextAction}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default CaseManager;
