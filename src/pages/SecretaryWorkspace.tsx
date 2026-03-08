import { useState } from "react";
import { FileSearch, Users, ClipboardList, FileText } from "lucide-react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import StreamingChat, { type ChatMessage, type Citation } from "@/components/StreamingChat";

type Tool = "search" | "hr" | "complaint" | "document";

const tools: { id: Tool; name: string; icon: React.ElementType; desc: string }[] = [
  { id: "search", name: "ค้นระเบียบสำนักปลัด", icon: FileSearch, desc: "RAG + Citation" },
  { id: "hr", name: "งานบุคคล / ธุรการ", icon: Users, desc: "Q&A ระเบียบงานบุคคล" },
  { id: "complaint", name: "เรื่องร้องเรียน / ร้องทุกข์", icon: ClipboardList, desc: "รับเรื่อง + ติดตามสถานะ" },
  { id: "document", name: "ร่างหนังสือ / บันทึกข้อความ", icon: FileText, desc: "เจนเอกสารราชการ" },
];

const sampleResponses: Record<string, string> = {
  search: `📋 **ค้นหาระเบียบสำนักปลัดเทศบาล**\n\n⚠️ *ระบบอยู่ในโหมด MVP — กรุณาระบุคำค้นหาเกี่ยวกับระเบียบที่ต้องการ*\n\nสำนักปลัดเทศบาลดูแลงานหลัก:\n- งานธุรการ / สารบรรณ\n- งานบุคลากร / ทรัพยากรบุคคล\n- งานนิติการ\n- งานป้องกันและบรรเทาสาธารณภัย\n- งานทะเบียนราษฎร\n\n💡 พิมพ์คำถามเกี่ยวกับระเบียบที่ต้องการค้นหาได้เลยค่ะ`,
  hr: `👥 **งานบุคคล / ธุรการ**\n\n⚠️ *ระบบอยู่ในโหมด MVP*\n\nรองรับการสอบถาม:\n- ระเบียบการลา / การมาปฏิบัติราชการ\n- การประเมินผลการปฏิบัติงาน\n- สวัสดิการข้าราชการ / พนักงาน\n- การฝึกอบรม / พัฒนาบุคลากร`,
  complaint: `📝 **ระบบรับเรื่องร้องเรียน / ร้องทุกข์**\n\n⚠️ *ระบบอยู่ในโหมด MVP — จะเชื่อมต่อระบบ Case Management ใน Phase 2*\n\nขั้นตอนการรับเรื่อง:\n1. บันทึกข้อมูลผู้ร้อง\n2. จำแนกประเภทเรื่องร้องเรียน\n3. ส่งต่อหน่วยงานที่เกี่ยวข้อง\n4. ติดตามผลดำเนินการ`,
  document: `📄 **ร่างหนังสือ / บันทึกข้อความ**\n\n⚠️ *ระบบอยู่ในโหมด MVP*\n\nรองรับการสร้างเอกสาร:\n- บันทึกข้อความ (A4)\n- หนังสือภายใน / หนังสือภายนอก\n- คำสั่ง / ประกาศ`,
};

const toolSuggestions: Record<string, string[]> = {
  search: ["ระเบียบงานสารบรรณ", "ขั้นตอนการรับหนังสือราชการ"],
  hr: ["ระเบียบการลาประเภทต่าง ๆ", "หลักเกณฑ์การประเมินผลงาน"],
  complaint: ["รับเรื่องร้องเรียนจากประชาชน", "ติดตามสถานะเรื่องร้องเรียน"],
  document: ["ร่างบันทึกข้อความเสนอปลัด", "ร่างคำสั่งแต่งตั้งคณะกรรมการ"],
};

const SecretaryWorkspace = () => {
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
      departmentName="สำนักปลัดเทศบาล"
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

export default SecretaryWorkspace;
