import { useRef } from "react";
import { Camera, X } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useLanguage } from "@/contexts/LanguageContext";

interface PhotoUploadProps {
  preview: string | null;
  onFileSelect: (file: File | null) => void;
}

const PhotoUpload = ({ preview, onFileSelect }: PhotoUploadProps) => {
  const { lang } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert(lang === "ar" ? "حجم الصورة يجب أن يكون أقل من 5 ميجابايت" : "Image must be less than 5MB");
        return;
      }
      onFileSelect(file);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex flex-col items-center gap-2 mb-2">
      <div
        className="relative cursor-pointer group"
        onClick={() => inputRef.current?.click()}
      >
        <Avatar className="h-20 w-20 border-2 border-dashed border-muted-foreground/30 group-hover:border-primary transition-colors">
          {preview ? (
            <AvatarImage src={preview} alt="Profile photo" className="object-cover" />
          ) : (
            <AvatarFallback className="bg-muted">
              <Camera className="w-6 h-6 text-muted-foreground" />
            </AvatarFallback>
          )}
        </Avatar>
        {preview && (
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -top-1 -end-1 bg-destructive text-destructive-foreground rounded-full p-0.5 shadow-sm hover:bg-destructive/90 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
      <span className="text-xs text-muted-foreground">
        {lang === "ar" ? "اضغط لرفع صورة" : "Click to upload photo"}
      </span>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
};

export default PhotoUpload;
