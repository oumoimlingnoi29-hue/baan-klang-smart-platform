import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart,
  Landmark,
  Wrench,
  Leaf,
  GraduationCap,
  Target,
  LogOut,
  Building2,
  School,
} from "lucide-react";

const departments = [
  {
    id: "secretary",
    name: "สำนักปลัดเทศบาล",
    icon: Building2,
    color: "bg-primary/10 text-primary",
    iconBg: "bg-primary",
    path: "/officer/workspace/secretary",
  },
  {
    id: "finance",
    name: "กองคลัง",
    icon: Landmark,
    color: "bg-gov-gold/10 text-gov-gold",
    iconBg: "bg-gov-gold",
    path: "/officer/workspace/finance",
  },
  {
    id: "engineering",
    name: "กองช่าง",
    icon: Wrench,
    color: "bg-gov-sky/10 text-gov-sky",
    iconBg: "bg-gov-sky",
    path: "/officer/workspace/engineering",
  },
  {
    id: "health",
    name: "กองสาธารณสุขและสิ่งแวดล้อม",
    icon: Leaf,
    color: "bg-gov-green/10 text-gov-green",
    iconBg: "bg-gov-green",
    path: "/officer/workspace/health",
  },
  {
    id: "strategy",
    name: "กองยุทธศาสตร์และงบประมาณ",
    icon: Target,
    color: "bg-gov-orange/10 text-gov-orange",
    iconBg: "bg-gov-orange",
    path: "/officer/workspace/strategy",
  },
  {
    id: "education",
    name: "กองการศึกษา",
    icon: GraduationCap,
    color: "bg-gov-sky/10 text-gov-sky",
    iconBg: "bg-gov-sky",
    path: "/officer/workspace/education",
  },
  {
    id: "welfare",
    name: "กองสวัสดิการสังคม",
    icon: Heart,
    color: "bg-gov-red/10 text-gov-red",
    iconBg: "bg-gov-red",
    path: "/officer/workspace/welfare",
  },
  {
    id: "school",
    name: "โรงเรียนเทศบาล",
    icon: School,
    color: "bg-gov-green/10 text-gov-green",
    iconBg: "bg-gov-green",
    path: "/officer/workspace/school",
  },
];

const DepartmentSelector = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gov-surface">
      {/* Top bar */}
      <div className="bg-gradient-hero">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gov-gold flex items-center justify-center">
              <span className="text-sm font-bold text-primary">บก</span>
            </div>
            <div>
              <h1 className="text-primary-foreground font-bold text-sm">บ้านกลาง CLT Smart Platform</h1>
              <p className="text-primary-foreground/60 text-xs">เจ้าหน้าที่: ผู้ดูแลระบบ</p>
            </div>
          </div>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground text-sm transition-colors"
          >
            <LogOut className="w-4 h-4" /> ออกจากระบบ
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center mb-10"
        >
          <h2 className="text-2xl font-bold text-foreground">เลือกกอง / หน่วยงาน</h2>
          <p className="text-muted-foreground mt-2">เลือกกองที่ต้องการเข้าใช้งาน AI Workspace</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((dept, i) => (
            <motion.button
              key={dept.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              onClick={() => navigate(dept.path)}
              className="group bg-card rounded-xl p-6 shadow-card hover:shadow-elevated transition-all duration-300 hover:scale-[1.02] text-left cursor-pointer"
            >
              <div className={`w-12 h-12 rounded-xl ${dept.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <dept.icon className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-foreground text-sm">{dept.name}</h3>
              <p className="text-xs text-muted-foreground mt-1">เข้าสู่ AI Workspace</p>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DepartmentSelector;
