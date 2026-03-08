import { useState } from "react";
import { FileSearch, BookOpen, Users, ClipboardList } from "lucide-react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import StreamingChat, { type ChatMessage, type Citation } from "@/components/StreamingChat";

type Tool = "search" | "student" | "staff" | "activity";

const tools: { id: Tool; name: string; icon: React.ElementType; desc: string }[] = [
  { id: "search", name: "ค้นระเบียบโรงเรียน", icon: FileSearch, desc: "RAG + Citation" },
  { id: "student", name: "งานนักเรียน / ผู้ปกครอง", icon: BookOpen, desc: "ทะเบียน / ผลการเรียน" },
  { id: "staff", name: "งานบุคลากรโรงเรียน", icon: Users, desc: "ครู / บุคลากรทางการศึกษา" },
  { id: "activity", name: "กิจกรรม / โครงการ", icon: ClipboardList, desc: "แผนงาน / รายงาน" },
];

const sampleResponses: Record<string, string> = {
  search: `📋 **ค้นหาระเบียบโรงเรียนเทศบาล**\n\n⚠️ *ระบบอยู่ในโหมด MVP*\n\nโรงเรียนเทศบาลรองรับงาน:\n- หลักสูตรและการจัดการเรียนการสอน\n- ทะเบียนนักเรียน / ผลการเรียน\n- งานบุคลากร (ครู / พนักงาน)\n- กิจกรรมพัฒนาผู้เรียน\n- งบประมาณ / พัสดุโรงเรียน\n\n💡 พิมพ์คำถามได้เลยค่ะ`,
  student: `👨‍🎓 **งานนักเรียน / ผู้ปกครอง**\n\n⚠️ *ระบบอยู่ในโหมด MVP*\n\nรองรับ:\n- สอบถามระเบียบการรับสมัคร\n- ข้อมูลหลักสูตร / แผนการเรียน\n- สวัสดิการนักเรียน (อาหารกลางวัน/นม)`,
  staff: `👩‍🏫 **งานบุคลากรโรงเรียน**\n\n⚠️ *ระบบอยู่ในโหมด MVP*\n\nรองรับ:\n- ระเบียบงานครู / บุคลากรทางการศึกษา\n- การประเมินวิทยฐานะ\n- การพัฒนาบุคลากร / อบรม`,
  activity: `📌 **กิจกรรม / โครงการ**\n\n⚠️ *ระบบอยู่ในโหมด MVP*\n\nรองรับ:\n- แผนงานประจำปี / โครงการ\n- รายงานผลกิจกรรม\n- สรุปงบประมาณโครงการ`,
};

const toolSuggestions: Record<string, string[]> = {
  search: ["ระเบียบการรับนักเรียน", "หลักสูตรการศึกษา"],
  student: ["ขั้นตอนสมัครเรียน", "สวัสดิการอาหารกลางวัน"],
  staff: ["เกณฑ์ประเมินวิทยฐานะครู", "ระเบียบการลาของบุคลากร"],
  activity: ["แผนกิจกรรมประจำปี", "สรุปผลโครงการเทอมที่ผ่านมา"],
};

const SchoolWorkspace = () => {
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
      departmentName="โรงเรียนเทศบาล"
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

export default SchoolWorkspace;
