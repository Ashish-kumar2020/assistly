import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Sparkles,
  UserRound,
  Palette,
  BrainCircuit,
  LogOut,
  Moon,
  Sun,
  ChevronDown,
  Save,
  Mail,
  Pencil,
  User,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import useSetting from "@/hooks/useSetting";

type Theme = "dark" | "light";

export default function SettingsPage() {
  const navigate = useNavigate();

  const {
    editProfileData,
    loading,
    error,
    settingsData,
    availableModels,
    selectedModel,
    updateCurrModel,
  } = useSetting();

  const [editUserName, setEditUserName] = useState<boolean>(false);

  const [theme, setTheme] = useState<Theme>("dark");
  const [model, setModel] = useState("");

  const [username, setUserName] = useState<string>();
  const [systemPrompt, setSystemPrompt] = useState("");

  // Synchronize saved settings with local form state
  useEffect(() => {
    if (selectedModel) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setModel(selectedModel);
    }
  }, [selectedModel]);

  useEffect(() => {
    if (settingsData?.theme) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTheme(settingsData.theme as Theme);
    }
  }, [settingsData]);

  useEffect(() => {
    if (settingsData?.system_prompt !== undefined) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSystemPrompt(settingsData.system_prompt ?? "");
    }
  }, [settingsData?.system_prompt]);

  const handleEditData = async () => {
    try {
      // Update profile and theme
      await editProfileData(username, theme, model,systemPrompt);

      // Update model only when it has changed
      if (model && model !== selectedModel) {
        await updateCurrModel(model);
      }
    } catch (error) {
      console.error("Failed to update settings:", error);
    }
  };

  return (
    <main className="min-h-screen bg-[#0D0D0D] text-white">
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#352316]">
              <Sparkles size={19} className="text-[#D28A50]" />
            </div>
            <span className="text-lg font-semibold">Lumora</span>
          </div>

          <button
            onClick={() => navigate("/workspace")}
            className="flex items-center gap-2 text-sm text-neutral-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to workspace
          </button>
        </header>

        {/* Page title */}
        <section className="mb-8 mt-10">
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <p className="mt-2 text-sm text-neutral-500">
            Manage your account and customize your AI workspace.
          </p>
        </section>

        <div className="space-y-6">
          {/* Profile */}
          <section className="rounded-2xl border border-white/10 bg-[#141414] p-6">
            <div className="mb-6 flex items-center gap-3">
              <UserRound size={19} className="text-[#D28A50]" />

              <div>
                <h2 className="text-sm font-semibold">Profile information</h2>
                <p className="mt-1 text-xs text-neutral-500">
                  Manage your personal information.
                </p>
              </div>
            </div>

            <div className="mb-6 flex items-center gap-4">
              <div className="flex size-14 items-center justify-center rounded-full bg-[#352316] text-xl font-semibold text-[#D28A50]">
                A
              </div>

              <div>
                <p className="text-sm font-medium">{settingsData?.username}</p>
                <p className="mt-1 text-xs text-neutral-500">
                  Personal account
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {/* Username */}
              <div>
                <label className="mb-2 block text-xs text-neutral-400">
                  Full name
                </label>

                <div className="relative">
                  <User
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
                  />

                  <input
                    value={
                      editUserName
                        ? (username ?? "")
                        : (settingsData?.username ?? "")
                    }
                    disabled={!editUserName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="h-11 w-full rounded-lg border border-white/10 bg-[#0D0D0D] pl-9 pr-10 text-sm outline-none transition focus:border-[#D28A50] disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <Pencil
                    size={15}
                    onClick={() => {
                      setUserName(settingsData?.username ?? "");
                      setEditUserName((prev) => !prev);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-neutral-500 hover:text-[#D28A50]"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-xs text-neutral-400">
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
                  />

                  <input
                    type="email"
                    value={settingsData?.email ?? ""}
                    disabled
                    className="h-11 w-full rounded-lg border border-white/10 bg-[#0D0D0D] pl-9 pr-10 text-sm outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Appearance */}
          <section className="rounded-2xl border border-white/10 bg-[#141414] p-6">
            <div className="mb-6 flex items-center gap-3">
              <Palette size={19} className="text-[#D28A50]" />

              <div>
                <h2 className="text-sm font-semibold">Appearance</h2>
                <p className="mt-1 text-xs text-neutral-500">
                  Choose your preferred workspace theme.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <button
                onClick={() => setTheme("dark")}
                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                  theme === "dark"
                    ? "border-[#D28A50] bg-[#292019]"
                    : "border-white/10 bg-[#0D0D0D] hover:border-white/20"
                }`}
              >
                <Moon size={20} className="text-[#D28A50]" />

                <div>
                  <p className="text-sm font-medium">Dark mode</p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Easy on the eyes.
                  </p>
                </div>
              </button>

              <button
                onClick={() => setTheme("light")}
                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                  theme === "light"
                    ? "border-[#D28A50] bg-[#292019]"
                    : "border-white/10 bg-[#0D0D0D] hover:border-white/20"
                }`}
              >
                <Sun size={20} className="text-[#D28A50]" />

                <div>
                  <p className="text-sm font-medium">Light mode</p>
                  <p className="mt-1 text-xs text-neutral-500">
                    A brighter workspace.
                  </p>
                </div>
              </button>
            </div>
          </section>

          {/* AI preferences */}
          <section className="rounded-2xl border border-white/10 bg-[#141414] p-6">
            <div className="mb-6 flex items-center gap-3">
              <BrainCircuit size={19} className="text-[#D28A50]" />

              <div>
                <h2 className="text-sm font-semibold">AI preferences</h2>
                <p className="mt-1 text-xs text-neutral-500">
                  Configure your default AI model.
                </p>
              </div>
            </div>

            <label className="mb-2 block text-xs text-neutral-400">
              Default model
            </label>

            <div className="relative max-w-md">
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                disabled={availableModels.length === 0}
                className="h-11 w-full appearance-none rounded-lg border border-white/10 bg-[#0D0D0D] px-3 pr-10 text-sm outline-none transition focus:border-[#D28A50] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="" disabled>
                  {availableModels.length === 0
                    ? "No installed models available"
                    : "Select an AI model"}
                </option>

                {availableModels.map((ollamaModel) => (
                  <option key={ollamaModel.name} value={ollamaModel.name}>
                    {ollamaModel.name}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500"
              />
            </div>

            <p className="mt-2 text-xs text-neutral-500">
              {availableModels.length} installed model(s) available in Ollama.
            </p>

            {model && (
              <p className="mt-3 text-xs text-neutral-400">
                Selected model:{" "}
                <span className="font-medium text-[#D28A50]">{model}</span>
              </p>
            )}
          </section>

          {/* System Prompt */}
          <div className="mt-8 border-t border-white/10 pt-6">
            <div className="mb-4">
              <h3 className="text-sm font-semibold">System prompt</h3>
              <p className="mt-1 text-xs text-neutral-500">
                Customize how Lumora behaves and responds to your messages.
              </p>
            </div>

            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              maxLength={10000}
              rows={8}
              placeholder="Define how you want Lumora to behave..."
              className="w-full resize-y rounded-lg border border-white/10 bg-[#0D0D0D] p-4 text-sm leading-6 text-white outline-none transition placeholder:text-neutral-600 focus:border-[#D28A50]"
            />

            <div className="mt-2 flex items-center justify-between">
              <p className="text-xs text-neutral-500">
                Instructions are applied to your AI conversations.
              </p>

              <span className="text-xs text-neutral-500">
                {systemPrompt.length}/10000
              </span>
            </div>
          </div>

          {/* Account */}
          <section className="rounded-2xl border border-white/10 bg-[#141414] p-6">
            <div className="mb-5 flex items-center gap-3">
              <UserRound size={19} className="text-[#D28A50]" />

              <div>
                <h2 className="text-sm font-semibold">Account</h2>
                <p className="mt-1 text-xs text-neutral-500">
                  Manage your account session.
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate("/login")}
              className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10"
            >
              <LogOut size={15} />
              Logout
            </button>
          </section>

          {/* Error */}
          {error && <p className="text-xs text-red-400">{error}</p>}

          {/* Save */}
          <div className="flex justify-end pb-8">
            <button
              onClick={handleEditData}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-[#A95425] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#BD6331] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={15} />
              {loading ? "Updating Changes..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
