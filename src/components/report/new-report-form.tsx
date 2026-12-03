"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  ChevronDown,
  Loader2,
  MapPin,
  X,
} from "lucide-react";
import { createReport, type ReportFieldErrors } from "@/app/actions/report";
import { CategoryPlaceholder } from "@/components/CategoryPlaceholder";
import {
  reportSchema,
  validateReportImageFile,
} from "@/lib/validators/report";
import { REPORT_CATEGORIES, type ReportType } from "@/types/database";

function formatLocalDateTimeInput(date: Date): string {
  const pad = (num: number) => String(num).padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function NewReportForm() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [reportType, setReportType] = useState<ReportType>("lost");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [maxDateTime, setMaxDateTime] = useState("");
  const [description, setDescription] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ReportFieldErrors>({});

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      const nowFormatted = formatLocalDateTimeInput(new Date());
      setEventDate((prev) => prev || nowFormatted);
      setMaxDateTime(nowFormatted);
    });
    return () => cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function clearFieldError(field: keyof ReportFieldErrors) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleTypeChange(nextType: ReportType) {
    setReportType(nextType);
    setErrorMessage(null);
    clearFieldError("type");
    clearFieldError("image");
  }

  function applySelectedFile(file: File | null) {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    const validationError = validateReportImageFile(file, reportType);
    if (validationError) {
      setSelectedFile(null);
      setPreviewUrl(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setFieldErrors((prev) => ({ ...prev, image: validationError }));
      return;
    }

    clearFieldError("image");
    setErrorMessage(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleFileInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (file) {
      applySelectedFile(file);
    }
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (!isSubmitting) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    if (isSubmitting) return;

    const file = event.dataTransfer.files?.[0] ?? null;
    if (file) {
      applySelectedFile(file);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setFieldErrors({});

    const parsedDate = eventDate ? new Date(eventDate) : null;
    const isoEventDate =
      parsedDate && !Number.isNaN(parsedDate.getTime())
        ? parsedDate.toISOString()
        : "";

    const clientValidation = reportSchema.safeParse({
      type: reportType,
      title,
      category,
      location,
      event_date: isoEventDate,
      description,
      image: selectedFile,
    });

    if (!clientValidation.success) {
      const flattened = clientValidation.error.flatten().fieldErrors;
      const nextErrors: ReportFieldErrors = {
        type: flattened.type?.[0],
        title: flattened.title?.[0],
        category: flattened.category?.[0],
        location: flattened.location?.[0],
        event_date: flattened.event_date?.[0],
        description: flattened.description?.[0],
        image: flattened.image?.[0],
      };

      setFieldErrors(nextErrors);
      setErrorMessage(
        nextErrors.title ??
        nextErrors.category ??
        nextErrors.location ??
        nextErrors.event_date ??
        nextErrors.description ??
        nextErrors.image ??
        "Periksa kembali isian formulir laporan."
      );
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();
    formData.set("type", clientValidation.data.type);
    formData.set("title", clientValidation.data.title);
    formData.set("category", clientValidation.data.category);
    formData.set("location", clientValidation.data.location);
    formData.set("event_date", clientValidation.data.event_date);
    formData.set("description", clientValidation.data.description);
    if (selectedFile) {
      formData.set("image", selectedFile);
    }

    const result = await createReport(formData);

    // createReport redirects on success; reaching here means an error occurred
    if (result && !result.success) {
      setErrorMessage(result.error);
      setFieldErrors(result.fieldErrors ?? {});
      setIsSubmitting(false);
    }
  }

  const isLost = reportType === "lost";
  const inputFocusClass = isLost
    ? "focus:border-red-500 focus:ring-2 focus:ring-red-100"
    : "focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
  const focusWithinClass = isLost
    ? "focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100"
    : "focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100";
  const submitButtonClass = isLost
    ? "bg-red-600 hover:bg-red-700 focus-visible:ring-red-600"
    : "bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-600";
  const submitLabel = isLost
    ? "Kirim Laporan Kehilangan"
    : "Kirim Laporan Temuan";

  return (
    <div className="min-h-screen w-full bg-background md:py-8 md:px-4">
      <div
        className={`min-h-screen md:min-h-0 w-full max-w-md md:max-w-4xl lg:max-w-5xl mx-auto bg-background md:bg-surface md:rounded-2xl md:border md:border-outline border-t-[3px] transition-colors duration-150 md:shadow-sm flex flex-col relative ${isLost ? "border-t-red-500 md:border-t-red-500" : "border-t-blue-600 md:border-t-blue-600"
          }`}
      >
        {/* 1. Top App Bar with Back Arrow & Title */}
        <header className="sticky top-0 z-20 bg-surface border-b border-outline px-4 md:px-6 py-3 flex items-center gap-3 md:rounded-t-2xl">
          <Link
            href="/"
            aria-label="Kembali ke Beranda"
            className={`inline-flex items-center justify-center w-9 h-9 rounded-full text-foreground hover:bg-surface-muted active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 ${isLost ? "focus-visible:ring-red-500" : "focus-visible:ring-blue-600"
              }`}
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-display text-lg leading-6 tracking-[-0.1px] font-bold text-foreground">
            Buat Laporan
          </h1>
        </header>

        <main className="flex-1 px-4 md:px-6 pt-5 pb-8 md:pb-6 flex flex-col gap-5">
          {/* 2. Segmented Control / Tab Toggle */}
          <section aria-label="Jenis laporan">
            <div
              role="tablist"
              aria-label="Pilih jenis laporan"
              className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-surface-muted border border-outline"
            >
              <button
                type="button"
                role="tab"
                id="tab-lost"
                aria-selected={isLost}
                disabled={isSubmitting}
                onClick={() => handleTypeChange("lost")}
                className={`py-2.5 px-3 rounded-xl font-display text-sm leading-5 font-semibold text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${isLost
                    ? "bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] shadow-sm"
                    : "text-on-surface-muted border border-transparent hover:text-foreground"
                  }`}
              >
                Kehilangan Barang
              </button>
              <button
                type="button"
                role="tab"
                id="tab-found"
                aria-selected={!isLost}
                disabled={isSubmitting}
                onClick={() => handleTypeChange("found")}
                className={`py-2.5 px-3 rounded-xl font-display text-sm leading-5 font-semibold text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${!isLost
                    ? "bg-[#EFF6FF] text-[#2563EB] border border-blue-200 shadow-sm"
                    : "text-on-surface-muted border border-transparent hover:text-foreground"
                  }`}
              >
                Menemukan Barang
              </button>
            </div>
          </section>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-2xl bg-lost-soft border border-lost-accent/20 px-4 py-3 flex items-start gap-2.5 text-on-lost-soft"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-lost-accent" />
              <p className="text-xs leading-4 font-medium">{errorMessage}</p>
            </div>
          )}

          {/* 3. Responsive Form (1 column on mobile, 2 columns on desktop) */}
          <form
            id="report-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {/* Kolom Kiri: Nama Barang, Kategori, Lokasi Kejadian, Tanggal & Waktu */}
              <div className="flex flex-col gap-4">
                {/* Nama Barang * */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="item-title"
                    className="flex items-center gap-1 font-display text-sm leading-5 font-semibold text-foreground"
                  >
                    <span>Nama Barang</span>
                    <span className="text-lost-accent" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="item-title"
                    name="title"
                    type="text"
                    required
                    maxLength={80}
                    disabled={isSubmitting}
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      clearFieldError("title");
                    }}
                    placeholder="Contoh: Flashdisk Sandisk Hitam 32GB"
                    className={`w-full bg-surface border rounded-2xl shadow-sm py-3 px-4 text-sm leading-5 text-foreground placeholder:text-on-surface-muted ${inputFocusClass} focus:outline-none transition-colors duration-150 disabled:opacity-60 ${fieldErrors.title ? "border-lost-accent" : "border-outline"
                      }`}
                  />
                  {fieldErrors.title && (
                    <p className="text-xs leading-4 text-lost-accent">
                      {fieldErrors.title}
                    </p>
                  )}
                </div>

                {/* Kategori * */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="item-category"
                    className="flex items-center gap-1 font-display text-sm leading-5 font-semibold text-foreground"
                  >
                    <span>Kategori</span>
                    <span className="text-lost-accent" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <div className="relative">
                    <select
                      id="item-category"
                      name="category"
                      required
                      disabled={isSubmitting}
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value);
                        clearFieldError("category");
                      }}
                      className={`w-full appearance-none bg-surface border rounded-2xl shadow-sm py-3 pl-4 pr-10 text-sm leading-5 ${inputFocusClass} focus:outline-none transition-colors duration-150 disabled:opacity-60 ${category ? "text-foreground" : "text-on-surface-muted"
                        } ${fieldErrors.category
                          ? "border-lost-accent"
                          : "border-outline"
                        }`}
                    >
                      <option value="" disabled>
                        Pilih kategori barang
                      </option>
                      {REPORT_CATEGORIES.map((cat) => (
                        <option
                          key={cat}
                          value={cat}
                          className="text-foreground bg-surface"
                        >
                          {cat}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-on-surface-muted pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                  {fieldErrors.category && (
                    <p className="text-xs leading-4 text-lost-accent">
                      {fieldErrors.category}
                    </p>
                  )}
                </div>

                {/* Lokasi Kejadian * */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="item-location"
                    className="flex items-center gap-1 font-display text-sm leading-5 font-semibold text-foreground"
                  >
                    <span>Lokasi Kejadian</span>
                    <span className="text-lost-accent" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <div
                    className={`flex items-center w-full bg-surface border rounded-2xl shadow-sm ${focusWithinClass} transition-colors duration-150 ${fieldErrors.location ? "border-lost-accent" : "border-outline"
                      }`}
                  >
                    <MapPin
                      className={`w-5 h-5 ml-4 shrink-0 pointer-events-none transition-colors duration-150 ${isLost ? "text-red-600" : "text-blue-600"
                        }`}
                      aria-hidden="true"
                    />
                    <input
                      id="item-location"
                      name="location"
                      type="text"
                      required
                      maxLength={120}
                      disabled={isSubmitting}
                      value={location}
                      onChange={(e) => {
                        setLocation(e.target.value);
                        clearFieldError("location");
                      }}
                      placeholder="Contoh: Lab Komputer Lt. 2 / Parkiran"
                      className="w-full bg-transparent border-0 py-3 pl-2.5 pr-4 text-sm leading-5 text-foreground placeholder:text-on-surface-muted focus:ring-0 focus:outline-none disabled:opacity-60"
                    />
                  </div>
                  {fieldErrors.location && (
                    <p className="text-xs leading-4 text-lost-accent">
                      {fieldErrors.location}
                    </p>
                  )}
                </div>

                {/* Tanggal & Waktu * */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="item-datetime"
                    className="flex items-center gap-1 font-display text-sm leading-5 font-semibold text-foreground"
                  >
                    <span>Tanggal &amp; Waktu</span>
                    <span className="text-lost-accent" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="item-datetime"
                    name="event_date"
                    type="datetime-local"
                    required
                    max={maxDateTime}
                    disabled={isSubmitting}
                    value={eventDate}
                    onClick={(e) => {
                      try {
                        e.currentTarget.showPicker?.();
                      } catch {
                        // Ignore in browsers where showPicker is unsupported or restricted
                      }
                    }}
                    onChange={(e) => {
                      setEventDate(e.target.value);
                      clearFieldError("event_date");
                    }}
                    className={`w-full cursor-pointer bg-surface border rounded-2xl shadow-sm py-3 px-4 text-sm leading-5 text-foreground tabular-nums ${inputFocusClass} focus:outline-none transition-colors duration-150 disabled:opacity-60 ${fieldErrors.event_date
                        ? "border-lost-accent"
                        : "border-outline"
                      }`}
                  />
                  {fieldErrors.event_date && (
                    <p className="text-xs leading-4 text-lost-accent">
                      {fieldErrors.event_date}
                    </p>
                  )}
                </div>
              </div>

              {/* Kolom Kanan: Deskripsi & Ciri Khusus, Dropzone Upload Foto, Submit Desktop */}
              <div className="flex flex-col gap-4">
                {/* Deskripsi & Ciri Khusus * */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="item-description"
                      className="flex items-center gap-1 font-display text-sm leading-5 font-semibold text-foreground"
                    >
                      <span>Deskripsi &amp; Ciri Khusus</span>
                      <span className="text-lost-accent" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <span className="text-xs leading-4 text-on-surface-muted tabular-nums">
                      {description.length}/1000
                    </span>
                  </div>
                  <textarea
                    id="item-description"
                    name="description"
                    rows={3}
                    required
                    maxLength={1000}
                    disabled={isSubmitting}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      clearFieldError("description");
                    }}
                    placeholder="Tuliskan warna, merek, stiker, atau ciri unik barang..."
                    className={`w-full bg-surface border rounded-2xl shadow-sm py-3 px-4 text-sm leading-5 text-foreground placeholder:text-on-surface-muted ${inputFocusClass} focus:outline-none transition-colors duration-150 resize-none disabled:opacity-60 ${fieldErrors.description
                        ? "border-lost-accent"
                        : "border-outline"
                      }`}
                  />
                  {fieldErrors.description && (
                    <p className="text-xs leading-4 text-lost-accent">
                      {fieldErrors.description}
                    </p>
                  )}
                </div>

                {/* Foto Barang (Dropzone) */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="item-photo"
                    className="flex items-center gap-1 font-display text-sm leading-5 font-semibold text-foreground"
                  >
                    <span>
                      {isLost
                        ? "Foto Barang (Opsional untuk kehilangan)"
                        : "Foto Barang (Wajib untuk temuan)"}
                    </span>
                    {!isLost && (
                      <span className="text-lost-accent" aria-hidden="true">
                        *
                      </span>
                    )}
                  </label>

                  {previewUrl && selectedFile ? (
                    <div className="rounded-2xl bg-surface border border-outline p-3 shadow-sm flex flex-col gap-3">
                      <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-surface-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={previewUrl}
                          alt="Preview foto barang"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => applySelectedFile(null)}
                          aria-label="Hapus foto yang dipilih"
                          className={`absolute top-2.5 right-2.5 inline-flex items-center justify-center w-8 h-8 rounded-full bg-foreground/75 text-surface hover:bg-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 ${isLost ? "focus-visible:ring-red-500" : "focus-visible:ring-blue-600"
                            }`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3 px-1">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs leading-4 font-medium text-foreground truncate">
                            {selectedFile.name}
                          </p>
                          <p className="text-[11px] leading-4 text-on-surface-muted tabular-nums">
                            {formatFileSize(selectedFile.size)}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => fileInputRef.current?.click()}
                          className={`shrink-0 font-display text-xs leading-4 font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 rounded ${isLost
                              ? "text-red-600 focus-visible:ring-red-500"
                              : "text-blue-600 focus-visible:ring-blue-600"
                            }`}
                        >
                          Ganti foto
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="item-photo"
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`flex flex-col items-center justify-center gap-2.5 py-5 px-4 rounded-2xl bg-surface border-2 border-dashed cursor-pointer transition-colors duration-150 text-center ${isDragging
                          ? isLost
                            ? "border-red-500 bg-red-50/50"
                            : "border-blue-600 bg-blue-50/50"
                          : fieldErrors.image
                            ? "border-lost-accent bg-lost-soft/20"
                            : isLost
                              ? "border-outline hover:border-red-300 hover:bg-red-50/30"
                              : "border-outline hover:border-blue-300 hover:bg-blue-50/30"
                        } ${isSubmitting ? "pointer-events-none opacity-60" : ""}`}
                    >
                      <div
                        className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors duration-150 ${isLost
                            ? "bg-red-50 text-red-600"
                            : "bg-blue-50 text-blue-600"
                          }`}
                      >
                        <Camera className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-display text-xs leading-4 font-semibold text-foreground">
                          Unggah foto (JPG, PNG, WEBP • Maks. 2MB)
                        </span>
                        <span className="text-xs leading-4 text-on-surface-muted">
                          {isLost
                            ? "Jika kosong, akan menggunakan ikon kategori"
                            : "Foto wajib diunggah agar pemilik mudah mengenali barang"}
                        </span>
                      </div>

                      {isLost && (
                        <div className="mt-1 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-background border border-outline-subtle">
                          <CategoryPlaceholder
                            category={category || "Lainnya"}
                            className="w-9 h-9 rounded-lg shrink-0"
                            iconClassName="w-5 h-5"
                          />
                          <span className="text-xs leading-4 text-on-surface-muted text-left">
                            Preview placeholder:{" "}
                            <strong className="font-semibold text-foreground">
                              {category || "Lainnya"}
                            </strong>
                          </span>
                        </div>
                      )}
                    </label>
                  )}

                  <input
                    ref={fileInputRef}
                    id="item-photo"
                    name="image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isSubmitting}
                    onChange={handleFileInputChange}
                    className="sr-only"
                  />

                  {fieldErrors.image && (
                    <p className="text-xs leading-4 text-lost-accent">
                      {fieldErrors.image}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button (full-width on mobile, centered below 2-column grid on desktop) */}
            <div className="mt-6 flex justify-center">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full md:w-auto md:min-w-[280px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-white shadow-md active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed font-display text-sm leading-5 font-semibold cursor-pointer ${submitButtonClass}`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mengirim Laporan...</span>
                  </>
                ) : (
                  <span>{submitLabel}</span>
                )}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
