import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  FileOutput,
  Download,
  Copy,
  Check,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type DocType = "memo" | "receipt" | "notification";

interface DocTemplate {
  id: DocType;
  name: string;
  desc: string;
}

const templates: DocTemplate[] = [
  { id: "memo", name: "บันทึกข้อความ (A4)", desc: "เสนอหัวหน้ากอง / ปลัด / นายกเทศมนตรี" },
  { id: "receipt", name: "ใบรับเรื่อง / สรุปคำร้อง", desc: "สำหรับจัดเก็บในแฟ้มงาน (Internal Note)" },
  { id: "notification", name: "หนังสือแจ้งผลการพิจารณา", desc: "แจ้งผู้ยื่นคำร้องทราบผล" },
];

const sampleMemo = `บันทึกข้อความ

ส่วนราชการ  กองสวัสดิการสังคม  เทศบาลตำบลบ้านกลาง
ที่  ลพ 52801/            วันที่  _______________
เรื่อง  ขออนุมัติช่วยเหลือประชาชนกรณี _______________

เรียน  นายกเทศมนตรีตำบลบ้านกลาง

ด้วย กองสวัสดิการสังคม ได้รับคำร้องขอรับความช่วยเหลือ
จากนาย/นาง _________________ เลขประจำตัวประชาชน _______________
ที่อยู่ _______________

ข้อเท็จจริง:
_______________________________________________________________

ความเห็นเจ้าหน้าที่:
ตามระเบียบกระทรวงมหาดไทย ว่าด้วยค่าใช้จ่ายเพื่อช่วยเหลือประชาชน
ตามอำนาจหน้าที่ขององค์กรปกครองส่วนท้องถิ่น พ.ศ. 2566 หมวด 5
กองสวัสดิการสังคมพิจารณาแล้วเห็นว่าผู้ร้องมีคุณสมบัติครบถ้วน

จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติ

                                    ลงชื่อ _______________
                                    (_______________) 
                                    ตำแหน่ง _______________

📚 แหล่งอ้างอิง:
- ระเบียบกระทรวงมหาดไทย ว่าด้วยค่าใช้จ่ายเพื่อช่วยเหลือประชาชนฯ พ.ศ. 2566
  (จากเอกสาร: ระเบียบงานของแต่ละงานกองสวัสดิการสังคม, หมวด 5)`;

const sampleReceipt = `ใบรับเรื่อง / สรุปคำร้อง
เทศบาลตำบลบ้านกลาง อ.เมือง จ.ลำพูน

เลขที่เรื่อง: WF-2568-____
วันที่รับเรื่อง: _______________

ผู้ยื่นคำร้อง: _______________
เลขประจำตัวประชาชน: _______________
ที่อยู่: _______________
โทรศัพท์: _______________

ประเภทคำร้อง: [ ] เบี้ยยังชีพ  [ ] ความพิการ  [ ] เด็กแรกเกิด
              [ ] ค่าจัดการศพ  [ ] ช่วยเหลือประชาชน  [ ] อื่นๆ

สรุปเรื่อง:
_______________________________________________________________

เอกสารที่ได้รับ:
☐ สำเนาบัตรประชาชน
☐ สำเนาทะเบียนบ้าน
☐ สมุดบัญชีธนาคาร
☐ ใบรับรองแพทย์ (กรณีพิการ)
☐ อื่นๆ _______________

ผู้รับเรื่อง: _______________
ตำแหน่ง: _______________`;

const DocumentGenerator = () => {
  const [selectedDoc, setSelectedDoc] = useState<DocType | null>(null);
  const [copied, setCopied] = useState(false);
  const [generated, setGenerated] = useState(false);

  const getContent = () => {
    switch (selectedDoc) {
      case "memo": return sampleMemo;
      case "receipt": return sampleReceipt;
      case "notification": return "หนังสือแจ้งผลการพิจารณา\n\n(Template อยู่ระหว่างพัฒนา — กรุณาระบุรายละเอียดเคสเพื่อให้ AI สร้างเอกสาร)";
      default: return "";
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!selectedDoc) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-card border-b border-border px-6 py-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <FileOutput className="w-5 h-5 text-accent-foreground" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">เจนเอกสาร (Document Generator)</h2>
              <p className="text-xs text-muted-foreground">สร้างเอกสารราชการ พร้อมอ้างอิงระเบียบจากไฟล์แนบ</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto">
            <h3 className="text-lg font-semibold text-foreground mb-4">เลือกประเภทเอกสาร</h3>
            <div className="grid gap-3">
              {templates.map((t, i) => (
                <motion.button
                  key={t.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => {
                    setSelectedDoc(t.id);
                    setGenerated(true);
                  }}
                  className="bg-card rounded-xl p-5 shadow-card hover:shadow-elevated transition-all cursor-pointer border border-border text-left flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-gov-gold/10 flex items-center justify-center shrink-0">
                    <FileText className="w-6 h-6 text-gov-gold" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-foreground">{t.name}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{t.desc}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="bg-card border-b border-border px-6 py-4 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setSelectedDoc(null); setGenerated(false); }}
              className="text-muted-foreground hover:text-foreground p-1"
            >
              ← กลับ
            </button>
            <h2 className="font-semibold text-foreground">
              {templates.find((t) => t.id === selectedDoc)?.name}
            </h2>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? <Check className="w-4 h-4 mr-1 text-gov-green" /> : <Copy className="w-4 h-4 mr-1" />}
              {copied ? "คัดลอกแล้ว" : "คัดลอก"}
            </Button>
            <Button variant="hero" size="sm">
              <Download className="w-4 h-4 mr-1" /> ส่งออก PDF
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">
          <div className="bg-card rounded-xl border border-border shadow-card p-8 font-mono text-sm whitespace-pre-wrap leading-relaxed text-foreground">
            {getContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentGenerator;
