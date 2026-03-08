import { useState } from "react";
import {
  MessageSquare,
  FileText,
  CheckSquare,
  FileOutput,
  ClipboardList,
  MessageCircle,
  FolderOpen,
} from "lucide-react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import StreamingChat, { type ChatMessage, type Citation } from "@/components/StreamingChat";
import CaseManager from "@/components/CaseManager";
import DocumentGenerator from "@/components/DocumentGenerator";

type Tool = "chat" | "intake" | "doccheck" | "docgen" | "summary" | "replies" | "cases";

const tools: { id: Tool; name: string; icon: React.ElementType; desc: string }[] = [
  { id: "chat", name: "แชทค้นระเบียบสวัสดิการ", icon: MessageSquare, desc: "RAG + Citation จากเอกสารแนบ" },
  { id: "intake", name: "รับเรื่องร้องเรียน/คำร้อง", icon: FileText, desc: "Case Intake + AI สรุปข้อเท็จจริง" },
  { id: "doccheck", name: "ตรวจเอกสาร/ความครบถ้วน", icon: CheckSquare, desc: "Checklist ตามประเภทสิทธิ" },
  { id: "docgen", name: "เจนเอกสาร", icon: FileOutput, desc: "บันทึกข้อความ / หนังสือแจ้งผล / ใบรับเรื่อง" },
  { id: "cases", name: "จัดการเคส / คำร้อง", icon: FolderOpen, desc: "ติดตามสถานะ + มอบหมายงาน" },
  { id: "summary", name: "สรุปเคสเพื่อเสนออนุมัติ", icon: ClipboardList, desc: "Timeline + Next Action" },
  { id: "replies", name: "คำตอบมาตรฐาน", icon: MessageCircle, desc: "แบบสั้น / แบบทางการ + อ้างอิง" },
];

const welfareCitations: Citation[] = [
  {
    docName: "ระเบียบงานของแต่ละงานกองสวัสดิการสังคม",
    section: "ข้อ 1 — เบี้ยยังชีพผู้สูงอายุ",
    quote: "ระเบียบกระทรวงมหาดไทยว่าด้วยหลักเกณฑ์การจ่ายเบี้ยยังชีพผู้สูงอายุขององค์กรปกครองส่วนท้องถิ่น พ.ศ. 2566",
  },
  {
    docName: "ระเบียบงานของแต่ละงานกองสวัสดิการสังคม",
    section: "ข้อ 2 — เบี้ยความพิการ",
    quote: "ระเบียบกระทรวงมหาดไทยว่าด้วยหลักเกณฑ์การจ่ายเงินเบี้ยความพิการฯ พ.ศ. 2553 (แก้ไขเพิ่มเติมถึงฉบับที่ 4 พ.ศ. 2562)",
  },
  {
    docName: "ระเบียบงานของแต่ละงานกองสวัสดิการสังคม",
    section: "ข้อ 6 — การช่วยเหลือประชาชน",
    quote: "ระเบียบกระทรวงมหาดไทย ว่าด้วยค่าใช้จ่ายเพื่อช่วยเหลือประชาชนตามอำนาจหน้าที่ขององค์กรปกครองส่วนท้องถิ่น พ.ศ. 2566",
  },
];

const sampleResponses: Record<string, string> = {
  chat: `🔍 **สรุป**: เบี้ยยังชีพผู้สูงอายุจ่ายตามอัตราขั้นบันได ตั้งแต่ 600-1,000 บาท/เดือน ตามช่วงอายุ

**ขั้นตอน**:
1. ผู้สูงอายุลงทะเบียนที่สำนักงานเทศบาล
2. เจ้าหน้าที่ตรวจสอบคุณสมบัติ
3. ประกาศรายชื่อผู้มีสิทธิ์
4. จ่ายเงินทุกเดือน

**เอกสารที่ต้องใช้**: บัตรประชาชน, ทะเบียนบ้าน, สมุดบัญชีธนาคาร

**หน่วยงานเจ้าภาพ**: กองสวัสดิการสังคม — งานสังคมสงเคราะห์

📚 **แหล่งอ้างอิง**:
- ระเบียบกระทรวงมหาดไทยว่าด้วยหลักเกณฑ์การจ่ายเบี้ยยังชีพผู้สูงอายุขององค์กรปกครองส่วนท้องถิ่น พ.ศ. 2566
  *(จากเอกสาร: ระเบียบงานของแต่ละงานกองสวัสดิการสังคม, ข้อ 1)*`,
  intake: `📋 **รับเรื่องร้องเรียน/คำร้อง**

**หมวดเรื่อง**: สวัสดิการผู้สูงอายุ — เบี้ยยังชีพ
**สรุปข้อเท็จจริง**: ประชาชนแจ้งว่าไม่ได้รับเบี้ยยังชีพ 2 เดือนติดต่อกัน

**ข้อมูลที่ต้องขอเพิ่ม**:
- หมายเลขบัตรประชาชน
- หมายเลขบัญชีธนาคาร
- วันที่ลงทะเบียน

**ขั้นตอนตามระเบียบ**:
1. ตรวจสอบรายชื่อจากทะเบียนผู้มีสิทธิ์
2. ตรวจสอบสถานะการโอนเงิน
3. หากพบปัญหา ให้จัดทำบันทึกข้อความเสนอหัวหน้ากอง

📚 **แหล่งอ้างอิง**:
- ระเบียบกระทรวงมหาดไทยว่าด้วยหลักเกณฑ์การจ่ายเบี้ยยังชีพผู้สูงอายุฯ พ.ศ. 2566
  *(จากเอกสาร: ระเบียบงานของแต่ละงานกองสวัสดิการสังคม, ข้อ 1)*`,
  doccheck: `✅ **ตรวจเอกสาร: ลงทะเบียนเบี้ยยังชีพผู้สูงอายุ**

| รายการ | สถานะ |
|--------|--------|
| สำเนาบัตรประชาชน | ✅ ครบ |
| สำเนาทะเบียนบ้าน | ❌ ขาด |
| สมุดบัญชีธนาคาร | ✅ ครบ |
| แบบคำร้อง | ✅ ครบ |

⚠️ **ขาดเอกสาร**: สำเนาทะเบียนบ้าน — กรุณาแจ้งผู้ยื่นจัดส่งเพิ่ม

📚 **แหล่งอ้างอิง**:
- ระเบียบกระทรวงมหาดไทยว่าด้วยหลักเกณฑ์การจ่ายเบี้ยยังชีพผู้สูงอายุฯ พ.ศ. 2566
  *(จากเอกสาร: ระเบียบงานของแต่ละงานกองสวัสดิการสังคม, ข้อ 1)*`,
  summary: `📊 **สรุปเคส #WF-2568-0042**

**เรื่อง**: ขอรับเบี้ยยังชีพผู้พิการ
**ผู้ร้อง**: นาย ก. (บัตรประชาชน xxx-xxxx-xxx)
**สถานะ**: 🟡 อยู่ระหว่างดำเนินการ

**Timeline**:
| วันที่ | การดำเนินการ | ผู้รับผิดชอบ |
|--------|-------------|-------------|
| 10 ม.ค. 68 | รับคำร้อง | จนท. สังคมสงเคราะห์ |
| 12 ม.ค. 68 | ตรวจเอกสาร - ครบ | จนท. สังคมสงเคราะห์ |
| 15 ม.ค. 68 | เสนอหัวหน้ากอง | หน.กองสวัสดิการ |

**Next Action**: รอนายกเทศมนตรีอนุมัติ

📚 **แหล่งอ้างอิง**:
- ระเบียบกระทรวงมหาดไทยว่าด้วยหลักเกณฑ์การจ่ายเงินเบี้ยความพิการฯ พ.ศ. 2553
  *(จากเอกสาร: ระเบียบงานของแต่ละงานกองสวัสดิการสังคม, ข้อ 2)*`,
  replies: `💬 **คำตอบมาตรฐานสำหรับประชาชน**

**แบบสั้น** (สำหรับ LINE/Facebook):
> สวัสดีค่ะ เบี้ยยังชีพผู้สูงอายุสามารถลงทะเบียนได้ที่กองสวัสดิการสังคม เทศบาลตำบลบ้านกลาง โดยเตรียมบัตรประชาชน ทะเบียนบ้าน และสมุดบัญชีธนาคาร ค่ะ

**แบบทางการ** (สำหรับหนังสือ):
> ตามที่ท่านสอบถามเกี่ยวกับเบี้ยยังชีพผู้สูงอายุนั้น ขอเรียนว่าผู้สูงอายุที่มีอายุครบ 60 ปีบริบูรณ์ขึ้นไป สามารถลงทะเบียนเพื่อขอรับเบี้ยยังชีพผู้สูงอายุได้ตามระเบียบกระทรวงมหาดไทยว่าด้วยหลักเกณฑ์การจ่ายเบี้ยยังชีพผู้สูงอายุขององค์กรปกครองส่วนท้องถิ่น พ.ศ. 2566

📚 **แหล่งอ้างอิง**:
- ระเบียบกระทรวงมหาดไทยว่าด้วยหลักเกณฑ์การจ่ายเบี้ยยังชีพผู้สูงอายุฯ พ.ศ. 2566
  *(จากเอกสาร: ระเบียบงานของแต่ละงานกองสวัสดิการสังคม, ข้อ 1)*`,
};

const toolSuggestions: Record<string, string[]> = {
  chat: [
    "เบี้ยยังชีพผู้สูงอายุมีขั้นตอนอย่างไร",
    "เบี้ยความพิการ ใช้เอกสารอะไรบ้าง",
    "เงินสงเคราะห์ค่าจัดการศพ ต้องทำอย่างไร",
    "เงินอุดหนุนเด็กแรกเกิด คุณสมบัติ",
  ],
  intake: [
    "ประชาชนแจ้งว่าไม่ได้รับเบี้ยยังชีพ 2 เดือน",
    "ผู้พิการต้องการลงทะเบียนรับเบี้ย",
    "ขอรับเงินช่วยเหลือกรณีประสบภัย",
  ],
  doccheck: [
    "ตรวจเอกสารลงทะเบียนเบี้ยยังชีพผู้สูงอายุ",
    "ตรวจเอกสารขอรับเบี้ยความพิการ",
  ],
  summary: [
    "สรุปเคส WF-2568-0042",
    "สรุปเคสทั้งหมดที่รออนุมัติ",
  ],
  replies: [
    "คำตอบเรื่องเบี้ยยังชีพผู้สูงอายุ",
    "คำตอบเรื่องการลงทะเบียนเด็กแรกเกิด",
  ],
};

const WelfareWorkspace = () => {
  const [activeTool, setActiveTool] = useState<Tool>("chat");
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({
    chat: [],
    intake: [],
    doccheck: [],
    summary: [],
    replies: [],
  });

  const handleToolChange = (id: string) => {
    setActiveTool(id as Tool);
  };

  const currentMessages = chatMessages[activeTool] || [];
  const setCurrentMessages = (msgs: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => {
    setChatMessages((prev) => ({
      ...prev,
      [activeTool]: typeof msgs === "function" ? msgs(prev[activeTool] || []) : msgs,
    }));
  };

  const renderContent = () => {
    if (activeTool === "cases") {
      return <CaseManager departmentId="welfare" />;
    }
    if (activeTool === "docgen") {
      return <DocumentGenerator />;
    }

    const toolData = tools.find((t) => t.id === activeTool)!;
    return (
      <StreamingChat
        toolName={toolData.name}
        toolDesc={toolData.desc}
        toolIcon={toolData.icon}
        suggestions={toolSuggestions[activeTool] || []}
        sampleResponse={sampleResponses[activeTool]}
        sampleCitations={welfareCitations}
        messages={currentMessages}
        setMessages={setCurrentMessages}
        placeholder={`พิมพ์คำถาม "${toolData.name}"...`}
      />
    );
  };

  return (
    <WorkspaceLayout
      departmentName="กองสวัสดิการสังคม"
      tools={tools}
      activeTool={activeTool}
      onToolChange={handleToolChange}
    >
      {renderContent()}
    </WorkspaceLayout>
  );
};

export default WelfareWorkspace;
