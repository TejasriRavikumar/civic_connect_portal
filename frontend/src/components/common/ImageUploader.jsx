import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { ImagePlus, X, Loader2 } from "lucide-react";
import { uploadFile } from "../../api/upload.api";

export default function ImageUploader({ value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setUploading(true);
    try {
      const { data } = await uploadFile(file);
      onChange(data.url);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed. Try a smaller image.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFile}
        className="hidden"
      />

      {value ? (
        <div className="relative w-full h-40 rounded-xl overflow-hidden group">
          <img src={value} alt="Uploaded" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full h-32 rounded-xl border-2 border-dashed border-black/10 dark:border-white/15 flex flex-col items-center justify-center gap-2 text-ink/40 dark:text-slate-500 hover:border-primary/40 hover:text-primary transition-colors disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <>
              <ImagePlus size={20} strokeWidth={1.5} />
              <span className="text-xs font-medium">Add a photo</span>
            </>
          )}
        </motion.button>
      )}

      {error && <p className="text-xs text-urgent mt-1.5">{error}</p>}
    </div>
  );
}