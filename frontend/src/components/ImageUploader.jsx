import React, { useState, useRef, useEffect } from "react";
import {
  Upload,
  X,
  Loader2,
  Image as ImageIcon,
  Check,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { uploadService } from "../services/uploadService";
import "./ImageUploader.css";

export default function ImageUploader({
  value = "",
  onChange,
  label = "Imagem",
  shape = "rounded", // "circle" | "rounded"
  aspectRatio = "16/9",
  objectFit = "cover",
  placeholder = "Cole uma URL direta ou envie um arquivo...",
  helperText = "Formatos aceitos: JPG, PNG, WebP, SVG ou GIF (máx 10MB)",
  maxSizeMB = 10,
  showUrlInput = true,
}) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [imageError, setImageError] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setImageError(false);
  }, [value]);

  const processFile = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      return toast.error("Por favor, selecione um arquivo de imagem válido.");
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      return toast.error(`A imagem deve ter no máximo ${maxSizeMB}MB.`);
    }

    setUploading(true);
    try {
      const response = await uploadService.uploadFile(file);
      const url = response.url || response.secure_url;
      if (url) {
        onChange(url);
        toast.success("Upload realizado com sucesso!");
      } else {
        throw new Error("URL não retornada pelo servidor.");
      }
    } catch (err) {
      console.warn("Falha no upload para o servidor:", err);
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange(reader.result);
        toast.success("Imagem carregada localmente!");
      };
      reader.readAsDataURL(file);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleClear = () => {
    onChange("");
    setImageError(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const triggerFilePicker = () => {
    if (!uploading) {
      fileInputRef.current?.click();
    }
  };

  const handlePreviewKeyDown = (e) => {
    if (!value && !uploading && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      triggerFilePicker();
    }
  };

  const isCircle = shape === "circle";
  const boxStyle = !isCircle && aspectRatio ? { aspectRatio } : {};
  const canClickPreview = !value && !uploading;

  return (
    <div className="image-uploader-container">
      {label && (
        <div className="image-uploader-label">
          <span>{label}</span>
          {value && !imageError && (
            <span className="image-uploader-active-badge">
              <Check size={14} aria-hidden="true" />
              <span>Imagem ativa</span>
            </span>
          )}
        </div>
      )}

      <div className="image-uploader-main">
        {/* Preview / Drop area */}
        <div
          className={`image-uploader-preview-box ${isCircle ? "circle" : ""} ${
            value ? "has-image" : ""
          } ${dragOver ? "dragover" : ""}`}
          style={boxStyle}
          role={canClickPreview ? "button" : undefined}
          tabIndex={canClickPreview ? 0 : undefined}
          aria-label={
            canClickPreview
              ? `${label}: clique ou arraste uma imagem para enviar`
              : undefined
          }
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => canClickPreview && triggerFilePicker()}
          onKeyDown={handlePreviewKeyDown}
        >
          {uploading && (
            <div
              className="image-uploader-loading-overlay"
              role="status"
              aria-live="polite"
            >
              <Loader2
                size={24}
                className="image-uploader-spinner"
                aria-hidden="true"
              />
              <span>Enviando...</span>
            </div>
          )}

          {value && !imageError ? (
            <img
              src={value}
              alt={`Pré-visualização de ${label}`}
              className={`image-uploader-img ${
                objectFit === "contain" ? "contain" : ""
              }`}
              onError={() => setImageError(true)}
            />
          ) : value && imageError ? (
            <div
              className="image-uploader-error-placeholder"
              onClick={triggerFilePicker}
            >
              <AlertCircle size={isCircle ? 24 : 30} aria-hidden="true" />
              <span>Não foi possível carregar esta imagem</span>
            </div>
          ) : (
            <div className="image-uploader-empty-placeholder">
              <ImageIcon
                size={isCircle ? 28 : 36}
                className="image-uploader-empty-icon"
                aria-hidden="true"
              />
              <span>
                {uploading
                  ? "Processando..."
                  : "Clique ou arraste uma imagem aqui"}
              </span>
            </div>
          )}
        </div>

        {/* Linha de Ações: Upload + Fallback URL */}
        <div className="image-uploader-actions-row">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="image-uploader-hidden-input"
            onChange={handleFileChange}
            disabled={uploading}
          />

          <button
            type="button"
            className="image-uploader-btn-upload"
            onClick={triggerFilePicker}
            disabled={uploading}
          >
            {uploading ? (
              <>
                <Loader2
                  size={16}
                  className="image-uploader-spinner"
                  aria-hidden="true"
                />
                <span>Enviando...</span>
              </>
            ) : (
              <>
                <Upload size={16} aria-hidden="true" />
                <span>{value ? "Trocar Imagem" : "Upload de Arquivo"}</span>
              </>
            )}
          </button>

          {showUrlInput && (
            <input
              type="url"
              className="image-uploader-url-input"
              aria-label={`URL externa para ${label}`}
              placeholder={placeholder}
              value={value && !value.startsWith("data:") ? value : ""}
              onChange={(e) => onChange(e.target.value)}
              disabled={uploading}
            />
          )}

          {value && (
            <button
              type="button"
              className="image-uploader-btn-remove"
              onClick={handleClear}
              disabled={uploading}
              title="Remover imagem"
              aria-label={`Remover ${label}`}
            >
              <X size={16} aria-hidden="true" />
              <span>Remover</span>
            </button>
          )}
        </div>

        {helperText && <p className="image-uploader-helper">{helperText}</p>}
      </div>
    </div>
  );
}