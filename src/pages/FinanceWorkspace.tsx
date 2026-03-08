import { useState } from "react";
import {
  MessageSquare,
  MessageCircle,
  ClipboardCheck,
  Route,
} from "lucide-react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import StreamingChat, { type ChatMessage, type Citation } from "@/components/StreamingChat";

type Tool = "qa" | "replies" | "checklist" | "caseroute";

const tools: { id: Tool; name: string; icon: React.ElementType; desc: string }[] = [
  { id: "qa", name: "Q&A ภาษี/ค่าธรรมเนียม", icon: MessageSquare, desc: "RAG + Citation จากกฎหมาย" },
  { id: "replies", name: "Standard Replies", icon: MessageCircle, desc: "คำตอบมาตรฐาน สั้น/ทางการ" },
  { id: "checklist", name: "Checklist ขั้นตอน", icon: ClipboardCheck, desc: "ข้อมูลที่ต้องใช้ จากไฟล์" },
  { id: "caseroute", name: "สรุปเคสและส่งต่อ", icon: Route, desc: "สรุป + ส่งต่องานที่เกี่ยวข้อง" },
];

const financeCitations: Citation[] = [
  {
    docName: "กฎหมายที่เกี่ยวข้องงานพัฒนารายได้",
    section: "ภาษีที่ดินและสิ่งปลูกสร้าง",
    quote: "พ.ร.บ. ภาษีที่ดินและสิ่งปลูกสร้าง พ.ศ. 2562",
  },
  {
    docName: "กฎหมายที่เกี่ยวข้องงานพัฒนารายได้",
    section: "ภาษีป้าย",
    quote: "พ.ร.บ. ภาษีป้าย พ.ศ. 2510 (แก้ไขเพิ่มเติม)",
  },
  {
    docName: "เทศบัญญัติเทศบาลตำบลบ้านกลาง เรื่อง กำหนดอัตราค่าธรรมเนียม",
    section: "ตารางอัตราค่าธรรมเนียม",
  },
];

const sampleResponses: Record<string, string> = {
  qa: `🔍 **ภาษีที่ดินและสิ่งปลูกสร้าง**

ตาม พ.ร.บ. ภาษีที่ดินและสิ่งปลูกสร้าง พ.ศ. 2562:

**อัตราภาษี**:
| ประเภท | อัตรา |
|--------|-------|
| ที่อยู่อาศัย | 0.02% - 0.10% |
| เกษตรกรรม | 0.01% - 0.10% |
| พาณิชยกรรม | 0.30% - 0.70% |
| ที่ดินรกร้างว่างเปล่า | 0.30% - 3.00% |

**กำหนดยื่น**: ภายในเดือนเมษายนของทุกปี
**ชำระภาษี**: ภายในเดือนมิถุนายน (หรือตามที่ประกาศ)

**เอกสาร**: โฉนดที่ดิน, บัตรประชาชน, ทะเบียนบ้าน

📚 **แหล่งอ้างอิง**:
- กฎหมายที่เกี่ยวข้องงานพัฒนารายได้ (ภาษีที่ดินและสิ่งปลูกสร้าง)
- พ.ร.บ. ภาษีที่ดินและสิ่งปลูกสร้าง พ.ศ. 2562`,
  replies: `💬 **คำตอบมาตรฐาน — ภาษีที่ดิน**

**แบบสั้น**:
> สวัสดีค่ะ ภาษีที่ดินและสิ่งปลูกสร้างต้องยื่นแบบภายในเดือนเมษายน และชำระภาษีภายในเดือนมิถุนายนค่ะ เตรียมโฉนดที่ดินและบัตรประชาชนมาด้วยนะคะ

**แบบทางการ**:
> เรียน ท่านเจ้าของที่ดิน/สิ่งปลูกสร้าง ขอแจ้งให้ทราบว่าตาม พ.ร.บ. ภาษีที่ดินและสิ่งปลูกสร้าง พ.ศ. 2562 ท่านมีหน้าที่ต้องชำระภาษีที่ดินและสิ่งปลูกสร้างประจำปี ภายในระยะเวลาที่กำหนด

📚 **แหล่งอ้างอิง**:
- กฎหมายที่เกี่ยวข้องงานพัฒนารายได้`,
  checklist: `📋 **Checklist — ภาษีที่ดินและสิ่งปลูกสร้าง**

| # | ขั้นตอน | ✓ |
|---|---------|---|
| 1 | ตรวจสอบบัญชีรายการที่ดิน/สิ่งปลูกสร้าง | ☐ |
| 2 | แจ้งการประเมินภาษีให้เจ้าของทรัพย์สิน | ☐ |
| 3 | รอระยะคัดค้าน 30 วัน | ☐ |
| 4 | ออกใบแจ้งการชำระภาษี | ☐ |
| 5 | รับชำระภาษี + ออกใบเสร็จ | ☐ |
| 6 | ติดตามผู้ค้างชำระ | ☐ |

📚 **แหล่งอ้างอิง**:
- กฎหมายที่เกี่ยวข้องงานพัฒนารายได้`,
  caseroute: `📤 **สรุปเคสและส่งต่อ**

กรุณาระบุรายละเอียดเคสเพื่อให้ AI สรุปและแนะนำการส่งต่อ

⚠️ *ระบบอยู่ในโหมด Demo — ฟีเจอร์ Case Routing จะเปิดใช้ใน Phase 2*`,
};

const toolSuggestions: Record<string, string[]> = {
  qa: ["ภาษีที่ดินอัตราเท่าไร", "ภาษีป้ายต้องยื่นเมื่อไร", "ค่าธรรมเนียมใบอนุญาตมีกี่ประเภท"],
  replies: ["คำตอบเรื่องภาษีที่ดิน", "คำตอบเรื่องค่าธรรมเนียม"],
  checklist: ["ขั้นตอนจัดเก็บภาษีที่ดิน", "ขั้นตอนจัดเก็บภาษีป้าย"],
  caseroute: ["สรุปเคสภาษีค้างชำระ"],
};

const FinanceWorkspace = () => {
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
      departmentName="กองคลัง"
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
        sampleCitations={financeCitations}
        messages={currentMessages}
        setMessages={setCurrentMessages}
        placeholder={`พิมพ์คำถาม "${toolData.name}"...`}
      />
    </WorkspaceLayout>
  );
};

export default FinanceWorkspace;
