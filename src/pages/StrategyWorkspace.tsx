import { useState } from "react";
import {
  MessageSquare,
  BarChart3,
  Target,
  FileSearch,
} from "lucide-react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import StreamingChat, { type ChatMessage, type Citation } from "@/components/StreamingChat";

type Tool = "progress" | "kpi" | "search";

const tools: { id: Tool; name: string; icon: React.ElementType; desc: string }[] = [
  { id: "progress", name: "สรุปความคืบหน้าโครงการ", icon: BarChart3, desc: "จากข้อมูลในระบบ" },
  { id: "kpi", name: "สร้าง KPI / Executive Summary", icon: Target, desc: "สรุปรายงานสำหรับผู้บริหาร" },
  { id: "search", name: "ค้นระเบียบ", icon: FileSearch, desc: "เมื่อมีเอกสารเพิ่ม" },
];

const sampleResponses: Record<string, string> = {
  progress: `📊 **สรุปความคืบหน้าโครงการ**

⚠️ *ระบบอยู่ในโหมด MVP — ฟีเจอร์สรุปโครงการจะเชื่อมต่อข้อมูลจริงใน Phase 2*

**ตัวอย่างรูปแบบรายงาน**:

| โครงการ | งบประมาณ | ใช้จ่าย | % | สถานะ |
|--------|---------|--------|---|-------|
| ก่อสร้างถนน ม.3 | 2,500,000 | 1,800,000 | 72% | 🟡 |
| ปรับปรุงระบบน้ำ ม.7 | 800,000 | 800,000 | 100% | 🟢 |
| ศูนย์พัฒนาเด็กเล็ก | 1,200,000 | 300,000 | 25% | 🔴 |`,
  kpi: `📈 **Executive Summary Template**

**เทศบาลตำบลบ้านกลาง — รายงานผลการดำเนินงาน**
**ไตรมาส**: _____ / ปีงบประมาณ: _____

**ภาพรวม**:
- จำนวนโครงการทั้งหมด: ___
- เสร็จสิ้น: ___ (___%)
- อยู่ระหว่างดำเนินการ: ___
- ล่าช้า: ___

**KPI หลัก**:
| ตัวชี้วัด | เป้า | ผลจริง | % |
|----------|------|--------|---|
| ความพึงพอใจประชาชน | 80% | ___% | |
| อัตราจัดเก็บรายได้ | 90% | ___% | |
| จำนวนเรื่องร้องเรียนที่แก้ไข | 100 | ___ | |

⚠️ *กรอกข้อมูลจริงเพื่อให้ AI สร้างรายงานฉบับสมบูรณ์*`,
  search: `🔍 **ค้นระเบียบ**

ขณะนี้ยังไม่มีเอกสารระเบียบเฉพาะสำหรับกองยุทธศาสตร์และงบประมาณในระบบ

**ไม่พบข้อมูลในเอกสารที่ระบบมี**

📌 **แนะนำ**: ติดต่อกองยุทธศาสตร์และงบประมาณ เทศบาลตำบลบ้านกลาง เพื่อขอข้อมูลเพิ่มเติม

หากมีการเพิ่มเอกสารระเบียบใหม่ในระบบ AI จะสามารถค้นหาและอ้างอิงได้ทันที`,
};

const toolSuggestions: Record<string, string[]> = {
  progress: ["สรุปโครงการทั้งหมดประจำปี 2568", "โครงการไหนล่าช้า"],
  kpi: ["สร้างรายงานสรุปไตรมาส 1", "KPI ความพึงพอใจประชาชน"],
  search: ["ค้นระเบียบงบประมาณ", "ระเบียบว่าด้วยแผนพัฒนาท้องถิ่น"],
};

const StrategyWorkspace = () => {
  const [activeTool, setActiveTool] = useState<Tool>("progress");
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({});

  const currentMessages = chatMessages[activeTool] || [];
  const setCurrentMessages = (msgs: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => {
    setChatMessages((prev) => ({
      ...prev,
      [activeTool]: typeof msgs === "function" ? msgs(prev[activeTool] || []) : msgs,
    }));
  };

  const toolData = tools.find((t) => t.id === activeTool)!;

  return (
    <WorkspaceLayout
      departmentName="กองยุทธศาสตร์และงบประมาณ"
      tools={tools}
      activeTool={activeTool}
      onToolChange={(id) => setActiveTool(id as Tool)}
    >
      <StreamingChat
        toolName={toolData.name}
        toolDesc={toolData.desc}
        toolIcon={toolData.icon}
        suggestions={toolSuggestions[activeTool] || []}
        sampleResponse={sampleResponses[activeTool]}
        messages={currentMessages}
        setMessages={setCurrentMessages}
        placeholder={`พิมพ์คำถาม "${toolData.name}"...`}
      />
    </WorkspaceLayout>
  );
};

export default StrategyWorkspace;
