import { useState } from "react";
import {
  MessageSquare,
  Trash2,
  ShieldAlert,
  Store,
  ClipboardCheck,
  Bell,
  Route,
} from "lucide-react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import StreamingChat, { type ChatMessage, type Citation } from "@/components/StreamingChat";

type Tool = "classify" | "search" | "notice" | "checklist" | "routing";

const tools: { id: Tool; name: string; icon: React.ElementType; desc: string }[] = [
  { id: "classify", name: "จำแนกปัญหา", icon: Trash2, desc: "ขยะ/สิ่งปฏิกูล/น้ำเสีย/ตลาด/กิจการอันตราย" },
  { id: "search", name: "ค้นเทศบัญญัติ + สรุปข้อกำหนด", icon: MessageSquare, desc: "RAG + Citation จากเทศบัญญัติ" },
  { id: "notice", name: "ข้อความแจ้งเตือนมาตรฐาน", icon: Bell, desc: "Standard Notice Text + อ้างอิง" },
  { id: "checklist", name: "Checklist ตรวจพื้นที่", icon: ClipboardCheck, desc: "สร้างจากเทศบัญญัติ" },
  { id: "routing", name: "ส่งต่องานที่เกี่ยวข้อง", icon: Route, desc: "Case Routing ตามประเภทปัญหา" },
];

const healthCitations: Citation[] = [
  {
    docName: "เทศบัญญัติเทศบาลตำบลบ้านกลาง เรื่อง ตลาด",
    year: "2555",
    section: "หมวด 1 — บททั่วไป",
    quote: "ห้ามมิให้ผู้ใดจัดตั้งตลาดเว้นแต่จะได้รับใบอนุญาตจากเจ้าพนักงานท้องถิ่น",
  },
  {
    docName: "เทศบัญญัติเทศบาลตำบลบ้านกลาง เรื่อง การควบคุมกิจการที่เป็นอันตรายต่อสุขภาพ",
    section: "หมวด 2 — การขออนุญาต",
  },
  {
    docName: "เทศบัญญัติเทศบาลตำบลบ้านกลาง ว่าด้วยการจัดการสิ่งปฏิกูล",
    year: "2560",
    section: "หมวด 3 — ข้อกำหนดด้านสุขลักษณะ",
  },
  {
    docName: "เทศบัญญัติเทศบาลตำบลบ้านกลาง ว่าด้วยการจัดการขยะมูลฝอยทั่วไป",
    year: "2560",
  },
  {
    docName: "เทศบัญญัติเทศบาลตำบลบ้านกลาง ว่าด้วยการจัดการน้ำเสีย",
    year: "2560",
  },
];

const sampleResponses: Record<string, string> = {
  classify: `🔍 **จำแนกปัญหา**

จากข้อมูลที่ได้รับ ระบบจำแนกปัญหาเป็น:

| ประเภท | รายละเอียด |
|--------|-----------|
| **หมวดหลัก** | ขยะมูลฝอยทั่วไป |
| **ประเภทย่อย** | ร้องเรียนการจัดเก็บขยะไม่ตรงเวลา |
| **ความเร่งด่วน** | 🟡 ปานกลาง |
| **งานที่รับผิดชอบ** | งานรักษาความสะอาด |

**แนวทางเบื้องต้น**:
1. ตรวจสอบตารางเก็บขยะในพื้นที่
2. ประสานงานผู้รับเหมาเก็บขยะ
3. แจ้งผลประชาชน

📚 **แหล่งอ้างอิง**:
- เทศบัญญัติเทศบาลตำบลบ้านกลาง ว่าด้วยการจัดการขยะมูลฝอยทั่วไป พ.ศ. 2560`,
  search: `🔍 **ค้นเทศบัญญัติ: การขอใบอนุญาตตลาด**

ตามเทศบัญญัติเทศบาลตำบลบ้านกลาง เรื่อง ตลาด พ.ศ. 2555:

**ข้อกำหนดสำคัญ**:
- ห้ามมิให้ผู้ใดจัดตั้งตลาดเว้นแต่จะได้รับใบอนุญาตจากเจ้าพนักงานท้องถิ่น
- ใบอนุญาตมีอายุ 1 ปี นับจากวันที่ออกใบอนุญาต
- ต้องชำระค่าธรรมเนียมตามอัตราที่กำหนดในเทศบัญญัติ

**เอกสารที่ต้องใช้**:
- สำเนาบัตรประชาชน
- สำเนาทะเบียนบ้าน
- แผนผังแสดงสถานที่ตั้งตลาด
- หนังสือยินยอมเจ้าของที่ดิน (กรณีไม่ใช่เจ้าของ)

**ค่าธรรมเนียม**: ตามอัตราท้ายเทศบัญญัติ

📚 **แหล่งอ้างอิง**:
- เทศบัญญัติเทศบาลตำบลบ้านกลาง เรื่อง ตลาด พ.ศ. 2555
  *(หมวด 1 — บททั่วไป)*`,
  notice: `📢 **ข้อความแจ้งเตือนมาตรฐาน**

**แบบสั้น (LINE/Facebook)**:
> แจ้งเตือน: ตามเทศบัญญัติเทศบาลตำบลบ้านกลาง ว่าด้วยการจัดการขยะมูลฝอยทั่วไป พ.ศ. 2560 ขอให้ท่านคัดแยกขยะก่อนทิ้ง และทิ้งขยะตามจุดที่กำหนดเท่านั้น หากฝ่าฝืนมีโทษปรับตามที่กฎหมายกำหนด

**แบบทางการ**:
> เรียน ผู้เกี่ยวข้อง
> ตามเทศบัญญัติเทศบาลตำบลบ้านกลาง ว่าด้วยการจัดการขยะมูลฝอยทั่วไป พ.ศ. 2560 ห้ามมิให้ผู้ใดเททิ้ง หรือทำให้มีขยะมูลฝอยในที่สาธารณะ เว้นแต่ในที่ที่เจ้าพนักงานท้องถิ่นจัดไว้ให้

📚 **แหล่งอ้างอิง**:
- เทศบัญญัติเทศบาลตำบลบ้านกลาง ว่าด้วยการจัดการขยะมูลฝอยทั่วไป พ.ศ. 2560`,
  checklist: `📋 **Checklist ตรวจพื้นที่ — ตลาด**

ตามเทศบัญญัติเทศบาลตำบลบ้านกลาง เรื่อง ตลาด พ.ศ. 2555:

| # | รายการตรวจสอบ | ผ่าน |
|---|-------------|------|
| 1 | มีใบอนุญาตจัดตั้งตลาดที่ยังไม่หมดอายุ | ☐ |
| 2 | พื้นตลาดสะอาด ไม่มีน้ำขัง | ☐ |
| 3 | มีที่รองรับขยะเพียงพอ | ☐ |
| 4 | มีระบบระบายน้ำที่เหมาะสม | ☐ |
| 5 | แสงสว่างเพียงพอ | ☐ |
| 6 | มีห้องน้ำ/ห้องส้วมตามจำนวนที่กำหนด | ☐ |
| 7 | ไม่มีสัตว์เลี้ยงในบริเวณตลาด | ☐ |
| 8 | ผู้ค้ามีสุขลักษณะตามที่กำหนด | ☐ |

📚 **แหล่งอ้างอิง**:
- เทศบัญญัติเทศบาลตำบลบ้านกลาง เรื่อง ตลาด พ.ศ. 2555`,
  routing: `🔀 **Case Routing**

จากข้อมูลที่ได้รับ ส่งเรื่องต่อไปยัง:

**งานที่รับผิดชอบ**: งานรักษาความสะอาด กองสาธารณสุขและสิ่งแวดล้อม
**ผู้รับผิดชอบ**: หัวหน้างานรักษาความสะอาด
**ระดับความเร่งด่วน**: 🟡 ปานกลาง
**กำหนดดำเนินการ**: ภายใน 3 วันทำการ

⚠️ *ระบบอยู่ในโหมด Demo — ระบบจัดการเคสจริงจะเปิดใช้ใน Phase 2*`,
};

const toolSuggestions: Record<string, string[]> = {
  classify: ["ร้องเรียนเรื่องขยะส่งกลิ่นเหม็น", "ตลาดไม่มีใบอนุญาต", "น้ำเสียไหลลงคลอง"],
  search: ["การขอใบอนุญาตตลาด", "ค่าธรรมเนียมเก็บขยะ", "กิจการอันตรายต่อสุขภาพมีอะไรบ้าง", "ข้อกำหนดเรื่องสิ่งปฏิกูล"],
  notice: ["แจ้งเตือนเรื่องคัดแยกขยะ", "แจ้งเตือนต่ออายุใบอนุญาตตลาด"],
  checklist: ["Checklist ตรวจตลาด", "Checklist ตรวจกิจการอันตราย"],
  routing: ["ร้องเรียนขยะไม่มาเก็บ", "แจ้งเหตุน้ำท่วมขังส่งกลิ่นเหม็น"],
};

const HealthWorkspace = () => {
  const [activeTool, setActiveTool] = useState<Tool>("search");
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
      departmentName="กองสาธารณสุขและสิ่งแวดล้อม"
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
        sampleCitations={healthCitations}
        messages={currentMessages}
        setMessages={setCurrentMessages}
        placeholder={`พิมพ์คำถาม "${toolData.name}"...`}
      />
    </WorkspaceLayout>
  );
};

export default HealthWorkspace;
