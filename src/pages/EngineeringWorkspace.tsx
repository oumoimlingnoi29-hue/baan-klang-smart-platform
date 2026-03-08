import { useState } from "react";
import {
  MessageSquare,
  Building2,
  Shovel,
  Wrench,
  ClipboardList,
  Image,
} from "lucide-react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import StreamingChat, { type ChatMessage, type Citation } from "@/components/StreamingChat";

type Tool = "classify" | "building" | "excavation" | "workorder" | "attachment";

const tools: { id: Tool; name: string; icon: React.ElementType; desc: string }[] = [
  { id: "classify", name: "คัดแยกงานช่าง", icon: Wrench, desc: "ถนน/อาคาร/ขุดถม/ซ่อมบำรุง" },
  { id: "building", name: "ผู้ช่วยงานควบคุมอาคาร", icon: Building2, desc: "สรุปข้อกำหนด + Checklist (RAG)" },
  { id: "excavation", name: "ผู้ช่วยขุดดิน/ถมดิน", icon: Shovel, desc: "สรุปเงื่อนไข/ขั้นตอน (RAG)" },
  { id: "workorder", name: "Work Order / Task List", icon: ClipboardList, desc: "สั่งงานลงพื้นที่ + ความเร่งด่วน" },
  { id: "attachment", name: "ตรวจรูป/ไฟล์ สรุปงาน", icon: Image, desc: "Attachment Review + รายการงาน" },
];

const engCitations: Citation[] = [
  {
    docName: "ระเบียบงานของแต่ละงานกองช่าง",
    section: "งานควบคุมอาคาร",
    quote: "พ.ร.บ.ควบคุมอาคาร พ.ศ. 2522 และกฎกระทรวงที่เกี่ยวข้อง",
  },
  {
    docName: "ระเบียบงานของแต่ละงานกองช่าง",
    section: "งานขุดดินถมดิน",
    quote: "พ.ร.บ.การขุดดินและถมดิน พ.ศ. 2543",
  },
  {
    docName: "เทศบัญญัติเทศบาลตำบลบ้านกลาง เรื่อง การควบคุมอาคาร",
    section: "หมวด 2 — ข้อกำหนดทางเทคนิค",
  },
];

const sampleResponses: Record<string, string> = {
  classify: `🔧 **คัดแยกงานช่าง**

| ประเภท | รายละเอียด |
|--------|-----------|
| **หมวดงาน** | งานก่อสร้าง/ควบคุมอาคาร |
| **ประเภทย่อย** | ขออนุญาตก่อสร้างอาคาร |
| **ความเร่งด่วน** | 🟢 ปกติ |
| **งานรับผิดชอบ** | งานควบคุมอาคาร กองช่าง |

**ขั้นตอนเบื้องต้น**:
1. ตรวจแบบแปลน/พิมพ์เขียว
2. ตรวจสอบระยะร่นตามกฎกระทรวง
3. ตรวจสอบผังเมือง
4. เสนออนุญาต

📚 **แหล่งอ้างอิง**:
- ระเบียบงานของแต่ละงานกองช่าง (งานควบคุมอาคาร)
- พ.ร.บ.ควบคุมอาคาร พ.ศ. 2522`,
  building: `🏗️ **ข้อกำหนดควบคุมอาคาร**

**สรุปข้อกำหนดหลัก** ตาม พ.ร.บ.ควบคุมอาคาร พ.ศ. 2522:

**ระยะร่น**:
- ด้านหน้า (ติดถนนสาธารณะ): ไม่น้อยกว่า 3 เมตร
- ด้านข้าง: ไม่น้อยกว่า 2 เมตร (อาคารสูงไม่เกิน 9 ม.)
- ด้านหลัง: ไม่น้อยกว่า 2 เมตร

**เอกสาร Checklist**:
| # | รายการ | สถานะ |
|---|--------|--------|
| 1 | แบบแปลน/พิมพ์เขียว (5 ชุด) | ☐ |
| 2 | สำเนาโฉนดที่ดิน | ☐ |
| 3 | สำเนาบัตรประชาชนเจ้าของอาคาร | ☐ |
| 4 | หนังสือรับรองวิศวกร (กรณีอาคารขนาดใหญ่) | ☐ |
| 5 | รายการคำนวณโครงสร้าง | ☐ |

📚 **แหล่งอ้างอิง**:
- ระเบียบงานของแต่ละงานกองช่าง (งานควบคุมอาคาร)
- พ.ร.บ.ควบคุมอาคาร พ.ศ. 2522`,
  excavation: `🏗️ **ขุดดิน/ถมดิน — สรุปเงื่อนไข**

ตาม พ.ร.บ. การขุดดินและถมดิน พ.ศ. 2543:

**กรณีต้องขออนุญาต**:
- ขุดดินลึกเกิน 3 เมตร หรือพื้นที่ปากบ่อเกิน 10,000 ตร.ม.
- ถมดินสูงเกินกว่าที่ดินข้างเคียงเกิน 2 เมตร และพื้นที่ถมเกิน 2,000 ตร.ม.

**ขั้นตอน**:
1. ยื่นคำขออนุญาตพร้อมแบบแปลน
2. วิศวกรรับรองแผนงาน (กรณีเกินขนาดที่กำหนด)
3. เจ้าพนักงานตรวจสอบ
4. ออกใบอนุญาต

📚 **แหล่งอ้างอิง**:
- ระเบียบงานของแต่ละงานกองช่าง (งานขุดดินถมดิน)
- พ.ร.บ. การขุดดินและถมดิน พ.ศ. 2543`,
  workorder: `📋 **Work Order — สั่งงานลงพื้นที่**

| รายการ | รายละเอียด |
|--------|-----------|
| **เลขที่** | ENG-2568-____ |
| **ประเภท** | ☐ ซ่อมถนน ☐ ซ่อมท่อ ☐ ตรวจอาคาร ☐ อื่นๆ |
| **สถานที่** | _______________ |
| **ความเร่งด่วน** | 🔴 ด่วน / 🟡 ปานกลาง / 🟢 ปกติ |
| **ผู้รับผิดชอบ** | _______________ |
| **กำหนดเสร็จ** | _______________ |

**รายการงาน**:
1. _______________
2. _______________
3. _______________

⚠️ *ระบบอยู่ในโหมด Demo — กรอกรายละเอียดเพื่อให้ AI สร้าง Work Order*`,
  attachment: `📎 **ตรวจรูป/ไฟล์ — สรุปรายการงาน**

ระบบรองรับการอัปโหลดรูปถ่ายและไฟล์เอกสารเพื่อให้ AI วิเคราะห์และสรุปเป็นรายการงาน

**ฟีเจอร์ที่รองรับ** (Phase 2):
- อัปโหลดรูปถ่ายจุดชำรุด
- AI วิเคราะห์ลักษณะความเสียหาย
- สรุปรายการงานพร้อมประเมินวัสดุ
- แนบรูปประกอบ Work Order

⚠️ *ฟีเจอร์นี้อยู่ระหว่างพัฒนาใน Phase 2*`,
};

const toolSuggestions: Record<string, string[]> = {
  classify: ["ถนนเป็นหลุมต้องซ่อม", "ขออนุญาตก่อสร้างบ้าน", "ขุดดินถมดินต้องทำอย่างไร"],
  building: ["ระยะร่นอาคารตามกฎกระทรวง", "เอกสารขออนุญาตก่อสร้าง", "อาคารต้องห้ามมีอะไรบ้าง"],
  excavation: ["ขุดดินลึกเท่าไรต้องขออนุญาต", "ถมดินสูงเกินกำหนดทำอย่างไร"],
  workorder: ["สร้าง Work Order ซ่อมถนน", "สั่งงานตรวจอาคาร"],
  attachment: ["อัปโหลดรูปจุดชำรุด"],
};

const EngineeringWorkspace = () => {
  const [activeTool, setActiveTool] = useState<Tool>("building");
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
      departmentName="กองช่าง"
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
        sampleCitations={engCitations}
        messages={currentMessages}
        setMessages={setCurrentMessages}
        placeholder={`พิมพ์คำถาม "${toolData.name}"...`}
      />
    </WorkspaceLayout>
  );
};

export default EngineeringWorkspace;
