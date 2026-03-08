import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Users } from "lucide-react";
import heroImage from "@/assets/landing-hero.png";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative overflow-hidden">
      {/* Left side — Robot image */}
      <div className="hidden md:block md:w-1/2 relative">
        <img
          src={heroImage}
          alt="น้องฝ้ายคำ ผู้ช่วยอัจฉริยะเทศบาลตำบลบ้านกลาง"
          className="w-full h-full object-cover object-left"
        />
      </div>

      {/* Mobile: background image */}
      <div className="md:hidden absolute inset-0">
        <img
          src={heroImage}
          alt=""
          className="w-full h-full object-cover opacity-20"
        />
      </div>

      {/* Right side — Green area with content */}
      <div className="relative z-10 md:w-1/2 min-h-screen flex flex-col items-center justify-center px-6 py-16"
           style={{ background: "linear-gradient(160deg, hsl(168 50% 28%) 0%, hsl(168 45% 22%) 50%, hsl(168 40% 18%) 100%)" }}>
        
        {/* Subtle map pattern overlay */}
        <div className="absolute inset-0 opacity-[0.07]"
             style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 30h60M30 0v60' stroke='%23fff' stroke-width='.5' fill='none'/%3E%3C/svg%3E\")" }} />

        <div className="relative z-10 text-center max-w-md w-full">
          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-12"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 border border-white/20 mb-5">
              <span className="text-2xl font-extrabold text-white">บก</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3 tracking-tight">
              บ้านกลาง CLT
              <br />
              Smart Platform
            </h1>
            <p className="text-white/60 text-base md:text-lg font-light">
              เทศบาลตำบลบ้านกลาง อำเภอเมือง จังหวัดลำพูน
            </p>
          </motion.div>

          {/* Two main buttons */}
          <div className="grid grid-cols-1 gap-4 w-full">
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              onClick={() => navigate("/officer/login")}
              className="group backdrop-blur-md bg-white/10 border border-white/15 rounded-2xl p-6 flex items-center gap-5 cursor-pointer hover:bg-white/20 hover:scale-[1.02] transition-all duration-300"
            >
              <div className="w-14 h-14 shrink-0 rounded-xl bg-white/15 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div className="text-left">
                <h2 className="text-lg font-bold text-white">สำหรับเจ้าหน้าที่</h2>
                <p className="text-sm text-white/50 mt-0.5">เข้าสู่ระบบงาน</p>
              </div>
            </motion.button>

            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              onClick={() => navigate("/citizen/chat")}
              className="group backdrop-blur-md bg-white/10 border border-white/15 rounded-2xl p-6 flex items-center gap-5 cursor-pointer hover:bg-white/20 hover:scale-[1.02] transition-all duration-300"
            >
              <div className="w-14 h-14 shrink-0 rounded-xl bg-gov-gold/70 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Users className="w-7 h-7 text-white" />
              </div>
              <div className="text-left">
                <h2 className="text-lg font-bold text-white">สำหรับประชาชน</h2>
                <p className="text-sm text-white/50 mt-0.5">สอบถาม น้องฝ้ายคำ</p>
              </div>
            </motion.button>
          </div>

          {/* Footer */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-10 text-white/30 text-xs"
          >
            © {new Date().getFullYear()} เทศบาลตำบลบ้านกลาง — Powered by AI
          </motion.p>
        </div>
      </div>
    </div>
  );
};

export default Landing;
