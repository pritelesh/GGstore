"use client";

import { Suspense, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { IconType } from "react-icons";
import {
  FiAlertCircle,
  FiBriefcase,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiImage,
  FiLogIn,
  FiUpload,
  FiUserPlus,
} from "react-icons/fi";

type Tab = "login" | "register" | "seller";

const TABS: { id: Tab; label: string; icon: IconType }[] = [
  { id: "login", label: "Login", icon: FiLogIn },
  { id: "register", label: "Register", icon: FiUserPlus },
  { id: "seller", label: "Seller", icon: FiBriefcase },
];

const INPUT_CLS =
  "w-full rounded-xl border border-white/5 bg-navy-950 px-4 py-3 text-sm text-white shadow-neu-in placeholder:text-gray-500 focus:border-gold-500/40 focus:shadow-neu-out focus:outline-none";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_RE = /^01[3-9]\d{8}$/;

function validEmail(value: string) {
  return EMAIL_RE.test(value.trim());
}

function validMobile(value: string) {
  return MOBILE_RE.test(value.replace(/\s|-/g, ""));
}

function Banner({
  kind,
  message,
}: {
  kind: "success" | "error";
  message: string;
}) {
  if (!message) return null;
  const cls =
    kind === "success"
      ? "border-success/30 bg-success/10 text-success"
      : "border-danger/40 bg-danger/10 text-danger";
  const Icon = kind === "success" ? FiCheckCircle : FiAlertCircle;
  return (
    <div
      className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${cls}`}
      role="status"
    >
      <Icon className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function TextInput({
  label,
  id,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  required,
  autoComplete,
}: {
  label: string;
  id: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <div className="block">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium text-gray-300"
      >
        {label}
        {required && <span className="text-gold-400"> *</span>}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className={`${INPUT_CLS} ${error ? "border-danger/50" : ""}`}
      />
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </div>
  );
}

function TextareaField({
  label,
  id,
  placeholder,
  value,
  onChange,
  required,
  rows = 4,
}: {
  label: string;
  id: string;
  placeholder?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  required?: boolean;
  rows?: number;
}) {
  return (
    <div className="block">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium text-gray-300"
      >
        {label}
        {required && <span className="text-gold-400"> *</span>}
      </label>
      <textarea
        id={id}
        rows={rows}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`${INPUT_CLS} resize-none`}
      />
    </div>
  );
}

function PasswordField({
  label,
  id,
  value,
  onChange,
  placeholder,
  error,
  required,
  autoComplete,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="block">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium text-gray-300"
      >
        {label}
        {required && <span className="text-gold-400"> *</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          className={`${INPUT_CLS} pr-11 ${error ? "border-danger/50" : ""}`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-gold-400"
        >
          {show ? <FiEyeOff /> : <FiEye />}
        </button>
      </div>
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </div>
  );
}

function FileUpload({
  label,
  id,
  required,
  accept,
  fileName,
  preview,
  hint,
  onChange,
  error,
}: {
  label: string;
  id: string;
  required?: boolean;
  accept: string;
  fileName?: string | null;
  preview?: string | null;
  hint?: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
}) {
  return (
    <div className="block">
      <span className="mb-1.5 block text-xs font-medium text-gray-300">
        {label}
        {required && <span className="text-gold-400"> *</span>}
      </span>
      <div className="flex items-center gap-3">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt={label}
            className="h-16 w-16 rounded-xl border border-white/10 object-cover shadow-neu-out"
          />
        ) : (
          <span className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-white/20 bg-navy-950 text-gray-500">
            <FiImage className="text-xl" />
          </span>
        )}
        <label
          htmlFor={id}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-navy-950 px-4 py-2.5 text-xs font-medium text-gray-300 shadow-neu-in transition-all hover:text-gold-400 hover:shadow-neu-out"
        >
          <FiUpload />
          {fileName ? "Change file" : "Upload"}
        </label>
        {fileName && (
          <span className="max-w-32 truncate text-xs text-gray-400">
            {fileName}
          </span>
        )}
      </div>
      {hint && <span className="mt-1 block text-xs text-gray-500">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
      <input
        id={id}
        type="file"
        accept={accept}
        onChange={onChange}
        className="sr-only"
      />
    </div>
  );
}

function SubmitButton({
  busy,
  children,
}: {
  busy: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="w-full rounded-xl bg-gold-500 px-4 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy ? "Please wait…" : children}
    </button>
  );
}

export default function AuthPage() {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6">
      <Suspense fallback={<p className="text-sm text-gray-300">Loading…</p>}>
        <AuthContent />
      </Suspense>
    </main>
  );
}

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<Tab>(() => {
    const value = searchParams.get("tab");
    return TABS.some((t) => t.id === value) ? (value as Tab) : "login";
  });

  const redirectAfterAuth = async (user?: { role?: string }) => {
    const next = searchParams.get("next");
    if (next && next.startsWith("/")) {
      router.replace(next);
      return;
    }
    if (!user) {
      router.replace("/");
      return;
    }
    switch (user.role) {
      case "admin":
        router.replace("/admin/dashboard");
        return;
      case "vendor": {
        try {
          const res = await fetch("/api/vendor/stats");
          const data = await res.json();
          if (res.ok && data?.vendor?.status === "Verified") {
            router.replace("/seller/dashboard");
          } else {
            router.replace("/seller/pending");
          }
        } catch {
          router.replace("/seller/pending");
        }
        return;
      }
      default:
        router.replace(next ?? "/");
    }
  };

  const updateTab = (next: Tab) => {
    setTab(next);
    router.replace(`/auth?tab=${next}`, { scroll: false });
  };

  const HEADINGS: Record<Tab, { title: string; sub: string }> = {
    login: { title: "Welcome back", sub: "Log in to continue shopping." },
    register: {
      title: "Create your account",
      sub: "Join KGSTORE and shop verified products.",
    },
    seller: {
      title: "Become a Seller",
      sub: "Apply to list products and grow your business on KGSTORE.",
    },
  };

  return (
    <div className="w-full max-w-md rounded-card bg-navy-900 p-6 shadow-neu-in sm:p-8">
      <div className="text-center">
        <span className="font-heading text-xl font-bold tracking-tight text-gold-500">
          KGSTORE
        </span>
        <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-white">
          {HEADINGS[tab].title}
        </h1>
        <p className="mt-1 text-xs text-gray-300 sm:text-sm">
          {HEADINGS[tab].sub}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-1.5 rounded-card bg-navy-950 p-1.5 shadow-neu-in">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => updateTab(t.id)}
              className={`flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-medium transition-all ${
                active
                  ? "bg-navy-800 text-gold-400 shadow-neu-out"
                  : "text-gray-300 hover:text-gold-400"
              }`}
            >
              <Icon className="hidden sm:block" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {tab === "login" && (
          <LoginForm
            onSwitch={() => updateTab("register")}
            onAuth={redirectAfterAuth}
          />
        )}
        {tab === "register" && (
          <RegisterForm
            onSwitch={() => updateTab("login")}
            onAuth={redirectAfterAuth}
          />
        )}
        {tab === "seller" && <SellerForm />}
      </div>
    </div>
  );
}

function LoginForm({
  onSwitch,
  onAuth,
}: {
  onSwitch: () => void;
  onAuth: (user?: { role?: string }) => void;
}) {
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.identifier.trim()) next.identifier = "Email or mobile is required.";
    if (!form.password) next.password = "Password is required.";
    else if (form.password.length < 8) next.password = "Password must be at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        onAuth(data.user);
      } else {
        setFeedback({ kind: "error", message: data.message ?? "Login failed." });
      }
    } catch {
      setFeedback({ kind: "error", message: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Banner kind={feedback?.kind ?? "success"} message={feedback?.message ?? ""} />
      <TextInput
        label="Email or Mobile"
        id="login-identifier"
        placeholder="you@example.com or 01XXXXXXXXX"
        value={form.identifier}
        onChange={set("identifier")}
        error={errors.identifier}
        required
        autoComplete="username"
      />
      <div>
        <PasswordField
          label="Password"
          id="login-password"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
          placeholder="••••••••"
          required
          autoComplete="current-password"
        />
        <div className="mt-2 flex items-center justify-between">
          <Link
            href="/auth/forgot-password"
            className="text-xs text-gold-400 transition-colors hover:text-gold-500 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
      </div>
      <SubmitButton busy={busy}>Login</SubmitButton>
      <p className="text-center text-xs text-gray-300">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="font-medium text-gold-400 hover:underline"
        >
          Register
        </button>
      </p>
    </form>
  );
}

function RegisterForm({
  onSwitch,
  onAuth,
}: {
  onSwitch: () => void;
  onAuth: (user?: { role?: string }) => void;
}) {
  const [form, setForm] = useState({
    fullName: "",
    mobile: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.fullName.trim()) next.fullName = "Full name is required.";
    if (!form.mobile.trim()) next.mobile = "Mobile number is required.";
    else if (!validMobile(form.mobile)) next.mobile = "Enter a valid 11-digit BD number.";
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!validEmail(form.email)) next.email = "Enter a valid email address.";
    if (!form.password) next.password = "Password is required.";
    else if (form.password.length < 8) next.password = "Password must be at least 8 characters.";
    if (form.confirm !== form.password) next.confirm = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.fullName,
          mobile: form.mobile,
          email: form.email,
          password: form.password,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        onAuth(data.user);
      } else {
        setFeedback({
          kind: "error",
          message: data.message ?? "Registration failed.",
        });
      }
    } catch {
      setFeedback({ kind: "error", message: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Banner kind={feedback?.kind ?? "success"} message={feedback?.message ?? ""} />
      <TextInput
        label="Full Name"
        id="reg-name"
        placeholder="Your full name"
        value={form.fullName}
        onChange={set("fullName")}
        error={errors.fullName}
        required
        autoComplete="name"
      />
      <TextInput
        label="Mobile Number"
        id="reg-mobile"
        placeholder="01XXXXXXXXX"
        value={form.mobile}
        onChange={set("mobile")}
        error={errors.mobile}
        required
        autoComplete="tel"
      />
      <TextInput
        label="Email"
        id="reg-email"
        type="email"
        placeholder="you@example.com"
        value={form.email}
        onChange={set("email")}
        error={errors.email}
        required
        autoComplete="email"
      />
      <PasswordField
        label="Password"
        id="reg-password"
        placeholder="At least 8 characters"
        value={form.password}
        onChange={set("password")}
        error={errors.password}
        required
        autoComplete="new-password"
      />
      <PasswordField
        label="Confirm Password"
        id="reg-confirm"
        placeholder="Repeat your password"
        value={form.confirm}
        onChange={set("confirm")}
        error={errors.confirm}
        required
        autoComplete="new-password"
      />
      <SubmitButton busy={busy}>Create Account</SubmitButton>
      <p className="text-center text-xs text-gray-300">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="font-medium text-gold-400 hover:underline"
        >
          Login
        </button>
      </p>
    </form>
  );
}

function SellerForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    mobile: "",
    email: "",
    password: "",
    confirm: "",
    nid: "",
    address: "",
    storeName: "",
    storeDescription: "",
    logo: null as File | null,
    banner: null as File | null,
    businessDoc: null as File | null,
  });
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  const set = (key: Exclude<keyof typeof form, "logo" | "banner" | "businessDoc">) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      setErrors((prev) => ({ ...prev, [key]: "" }));
    };

  const bindFile = (key: "logo" | "banner") => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setForm((f) => ({ ...f, [key]: file }));
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (key === "logo") setLogoPreview(reader.result as string);
      else setBannerPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const setDoc = (e: ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, businessDoc: e.target.files?.[0] ?? null }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.fullName.trim()) next.fullName = "Full name is required.";
    if (!form.mobile.trim()) next.mobile = "Mobile number is required.";
    else if (!validMobile(form.mobile)) next.mobile = "Enter a valid 11-digit BD number.";
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!validEmail(form.email)) next.email = "Enter a valid email address.";
    if (!form.password) next.password = "Password is required.";
    else if (form.password.length < 8) next.password = "Password must be at least 8 characters.";
    if (form.confirm !== form.password) next.confirm = "Passwords do not match.";
    if (!form.nid.trim()) next.nid = "NID / Voter ID is required.";
    else if (form.nid.replace(/\D/g, "").length < 6) next.nid = "Enter a valid NID number.";
    if (!form.address.trim()) next.address = "Address is required.";
    if (!form.storeName.trim()) next.storeName = "Store name is required.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setFeedback(null);
    setBusy(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === "businessDoc" || key === "logo" || key === "banner") {
          if (value instanceof File) data.append(key, value);
        } else if (value !== null && value !== undefined) {
          data.append(key, String(value));
        }
      });
      const res = await fetch("/api/auth/seller", { method: "POST", body: data });
      const json = await res.json();
      if (res.ok) {
        router.push("/seller/pending");
      } else {
        setFeedback({ kind: "error", message: json.message ?? "Submission failed." });
      }
    } catch {
      setFeedback({ kind: "error", message: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Banner kind={feedback?.kind ?? "success"} message={feedback?.message ?? ""} />
      <TextInput
        label="Full Name"
        id="seller-name"
        placeholder="Your full name"
        value={form.fullName}
        onChange={set("fullName")}
        error={errors.fullName}
        required
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextInput
          label="Mobile"
          id="seller-mobile"
          placeholder="01XXXXXXXXX"
          value={form.mobile}
          onChange={set("mobile")}
          error={errors.mobile}
          required
        />
        <TextInput
          label="Email"
          id="seller-email"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={set("email")}
          error={errors.email}
          required
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <PasswordField
          label="Password"
          id="seller-password"
          placeholder="At least 8 characters"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
          required
        />
        <PasswordField
          label="Confirm Password"
          id="seller-confirm"
          placeholder="Repeat password"
          value={form.confirm}
          onChange={set("confirm")}
          error={errors.confirm}
          required
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextInput
          label="NID / Voter ID Number"
          id="seller-nid"
          placeholder="Your NID number"
          value={form.nid}
          onChange={set("nid")}
          error={errors.nid}
          required
          autoComplete="off"
        />
        <TextInput
          label="Store Name"
          id="seller-store"
          placeholder="Your store name"
          value={form.storeName}
          onChange={set("storeName")}
          error={errors.storeName}
          required
        />
      </div>
      <TextInput
        label="Address"
        id="seller-address"
        placeholder="Shop / business address"
        value={form.address}
        onChange={set("address")}
        error={errors.address}
        required
        autoComplete="street-address"
      />
      <TextareaField
        label="Store Description"
        id="seller-desc"
        placeholder="Tell buyers what your store offers…"
        value={form.storeDescription}
        onChange={set("storeDescription")}
        rows={3}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FileUpload
          label="Store Logo"
          id="seller-logo"
          accept="image/*"
          fileName={form.logo?.name}
          preview={logoPreview}
          onChange={bindFile("logo")}
        />
        <FileUpload
          label="Store Banner"
          id="seller-banner"
          accept="image/*"
          fileName={form.banner?.name}
          preview={bannerPreview}
          onChange={bindFile("banner")}
        />
      </div>
      <FileUpload
        label="Business Documents"
        id="seller-doc"
        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
        fileName={form.businessDoc?.name}
        hint="Optional — e.g. trade license. Limit 10MB."
        onChange={setDoc}
      />
      <SubmitButton busy={busy}>Submit Application</SubmitButton>
      <p className="text-center text-xs text-gray-300">
        Already registered as a seller?{" "}
        <button
          type="button"
          onClick={() => router.replace("/auth?tab=login", { scroll: false })}
          className="font-medium text-gold-400 hover:underline"
        >
          Login
        </button>
      </p>
    </form>
  );
}