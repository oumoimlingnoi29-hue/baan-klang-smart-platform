import { X, FileText, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import type { Citation } from "./StreamingChat";

interface ReferenceViewerProps {
  citations: Citation[];
  onClose: () => void;
}

const ReferenceViewer = ({ citations, onClose }: ReferenceViewerProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="relative w-full max-w-lg max-h-[80vh] bg-card rounded-t-2xl sm:rounded-2xl shadow-elevated overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-gov-gold" />
            <h3 className="font-semibold text-foreground">แหล่งอ้างอิง ({citations.length})</h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Citations list */}
        <div className="overflow-y-auto p-4 space-y-3">
          {citations.map((c, i) => (
            <div key={i} className="bg-muted rounded-xl p-4 space-y-2">
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-md bg-gov-gold/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-gov-gold">{i + 1}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{c.docName}</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {c.year && (
                      <span className="text-xs bg-accent text-accent-foreground rounded px-2 py-0.5">
                        พ.ศ. {c.year}
                      </span>
                    )}
                    {c.page && (
                      <span className="text-xs bg-accent text-accent-foreground rounded px-2 py-0.5">
                        หน้า {c.page}
                      </span>
                    )}
                    {c.section && (
                      <span className="text-xs bg-accent text-accent-foreground rounded px-2 py-0.5">
                        {c.section}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {c.quote && (
                <div className="ml-8 border-l-2 border-gov-gold/30 pl-3">
                  <p className="text-xs text-muted-foreground italic">"{c.quote}"</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-border bg-muted/50 shrink-0">
          <p className="text-xs text-muted-foreground text-center">
            อ้างอิงจากเอกสารที่ระบบมีเท่านั้น • หากไม่พบเลขหน้าจะระบุหัวข้อ/ส่วนแทน
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default ReferenceViewer;
