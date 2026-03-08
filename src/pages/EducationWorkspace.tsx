import { useState } from "react";
import {
  MessageSquare,
  ClipboardList,
  FileText,
  BookOpen,
} from "lucide-react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import StreamingChat, { type ChatMessage, type Citation } from "@/components/StreamingChat";

type Tool = "qa" | "howto" | "draft" | "reference";

const tools: { id: Tool; name: string; icon: React.ElementType; desc: string }[] = [
  { id: "qa", name: "Q&A ระเบียบงานบุคคล/วิทยฐานะ", icon: MessageSquare, desc: "RAG + Citation" },
  { id: "howto", name: "How-to ขั้นตอน + Checklist", icon: ClipboardList, desc: "ขั้นตอนทำเรื่องต่าง ๆ" },
  { id: "draft", name: "ร่างข้อความภายใน/คำสั่ง", icon: FileText, desc: "สร้างบันทึก/คำสั่ง (ถ้ามี template)" },
  { id: "reference", name: "Reference Viewer", icon: BookOpen, desc: "เปิดดูเอกสารอ้างอิง" },
];

const eduCitations: Citation[] = [
  {
    docName: "ระเบียบงานของงานบุคคลกองการศึกษา",
    section: "หลักเกณฑ์วิทยฐานะ",
    quote: "หลักเกณฑ์และวิธีการประเมินตำแหน่งและวิทยฐานะข้าราชการครูและบุคลากรทางการศึกษา",
  },
  {
    docName: "ระเบียบงานของงานบุคคลกองการศึกษา",
    section: "การประเมินผลการปฏิบัติงาน",
  },
];

const sampleResponses: Record<string, string> = {
  qa: `🔍 **หลักเกณฑ์วิทยฐานะครูเทศบาล**

ตามระเบียบงานของงานบุคคลกองการศึกษา:

**คุณสมบัติ**:
- ดำรงตำแหน่งครูมาแล้วไม่น้อยกว่า 5 ปี
- มีผลการประเมินการปฏิบัติงานย้อนหลัง 3 รอบ ไม่ต่ำกว่าดี
- มีผลงานทางวิชาการตามที่กำหนด

**ขั้นตอน**:
1. เขียนรายงานผลการปฏิบัติงาน
2. เสนอผลงานทางวิชาการ
3. คณะกรรมการประเมิน
4. ประกาศผล

📚 **แหล่งอ้างอิง**:
- ระเบียบงานของงานบุคคลกองการศึกษา (หลักเกณฑ์วิทยฐานะ)`,
  howto: `📋 **How-to: ขั้นตอนเลื่อนวิทยฐานะ**

| # | ขั้นตอน | กำหนดเวลา |
|---|---------|----------|
| 1 | ตรวจสอบคุณสมบัติ | ตลอดปี |
| 2 | จัดทำแบบรายงานผลงาน | ก่อนยื่น 30 วัน |
| 3 | ยื่นคำขอพร้อมเอกสาร | ตาม กำหนดรอบ |
| 4 | คณะกรรมการพิจารณา | 60 วัน |
| 5 | ประกาศผล | 30 วัน |

📚 **แหล่งอ้างอิง**:
- ระเบียบงานของงานบุคคลกองการศึกษา`,
  draft: `📝 **ร่างข้อความภายใน**

ระบบรองรับการร่างเอกสาร:
- บันทึกข้อความภายใน
- คำสั่งแต่งตั้ง/มอบหมาย
- ข้อความแจ้งเวียน

กรุณาระบุประเภทเอกสารและรายละเอียดที่ต้องการ

⚠️ *ระบบอยู่ในโหมด Demo — Template เอกสารจะเพิ่มเติมใน Phase 2*`,
  reference: `📚 **เอกสารอ้างอิงที่มีในระบบ — กองการศึกษา**

| # | ชื่อเอกสาร | ประเภท |
|---|-----------|--------|
| 1 | ระเบียบงานของงานบุคคลกองการศึกษา | ระเบียบงาน |

**หมายเหตุ**: คลิกที่ปุ่ม "อ้างอิง" ใต้คำตอบ AI เพื่อดูรายละเอียดแหล่งที่มาแบบเต็ม

หากต้องการเพิ่มเอกสารอ้างอิง กรุณาติดต่อผู้ดูแลระบบ`,
};

const toolSuggestions: Record<string, string[]> = {
  qa: ["หลักเกณฑ์วิทยฐานะครูเทศบาล", "การประเมินผลการปฏิบัติงาน", "การเลื่อนขั้นเงินเดือน"],
  howto: ["ขั้นตอนเลื่อนวิทยฐานะ", "ขั้นตอนประเมินผลการปฏิบัติงาน"],
  draft: ["ร่างบันทึกข้อความเรื่องแต่งตั้งคณะกรรมการ"],
  reference: ["แสดงเอกสารอ้างอิงทั้งหมด"],
};

const EducationWorkspace = () => {
  const [activeTool, setActiveTool] = useState<Tool>("qa");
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
      departmentName="กองการศึกษา"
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
        sampleCitations={eduCitations}
        messages={currentMessages}
        setMessages={setCurrentMessages}
        placeholder={`พิมพ์คำถาม "${toolData.name}"...`}
      />
    </WorkspaceLayout>
  );
};

export default EducationWorkspace;
