
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useProfile from "@/hooks/useProfile";

type AuthMode = "login" | "signup";

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();
  const { userSignup, userLogin, loading, error } = useProfile();

  const isSignup = mode === "signup";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      if (isSignup) {
        await userSignup(name.trim(), email.trim(), password);
        switchMode("login")
      } else {
        await userLogin(email.trim(), password);
        navigate("/workspace");
      }

      
    } catch {
      // Error is already maintained by useProfile.
    }finally{
        setName("");
        setPassword("");
        setEmail("")
    }
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setName("");
    setEmail("");
    setPassword("");
  };

  return (
    <main className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-105">
        <div className="flex flex-col items-center mb-9">
          <div className="w-12 h-12 rounded-2xl bg-[#a94f1d] flex items-center justify-center mb-4 shadow-lg shadow-orange-950/20">
            <span className="text-2xl">✧</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight">
            Lumora
          </h1>

          <p className="text-sm text-neutral-500 mt-2">
            Your personal AI workspace
          </p>
        </div>

        <div className="border border-[#292929] bg-[#141414] rounded-2xl p-7 sm:p-8">
          <div className="mb-7">
            <h2 className="text-xl font-semibold">
              {isSignup ? "Create your account" : "Welcome back"}
            </h2>

            <p className="text-sm text-neutral-500 mt-2">
              {isSignup
                ? "Get started with your personal AI assistant."
                : "Sign in to continue your conversations."}
            </p>
          </div>

          <div className="grid grid-cols-2 bg-[#0c0c0c] p-1 rounded-lg mb-7">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`py-2 text-sm rounded-md transition cursor-pointer ${
                !isSignup
                  ? "bg-[#29231f] text-[#e7a36e]"
                  : "text-neutral-500 hover:text-white"
              }`}
            >
              Sign in
            </button>

            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`py-2 text-sm rounded-md transition cursor-pointer ${
                isSignup
                  ? "bg-[#29231f] text-[#e7a36e]"
                  : "text-neutral-500 hover:text-white"
              }`}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isSignup && (
              <div>
                <label className="text-sm text-neutral-300 block mb-2">
                  Full name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  required
                  className="w-full h-11 px-3 rounded-lg bg-[#0c0c0c] border border-[#303030] outline-none text-sm placeholder:text-neutral-600 focus:border-[#b66a3b] transition"
                />
              </div>
            )}

            <div>
              <label className="text-sm text-neutral-300 block mb-2">
                Email address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full h-11 px-3 rounded-lg bg-[#0c0c0c] border border-[#303030] outline-none text-sm placeholder:text-neutral-600 focus:border-[#b66a3b] transition"
              />
            </div>

            <div>
              <label className="text-sm text-neutral-300 block mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full h-11 px-3 pr-16 rounded-lg bg-[#0c0c0c] border border-[#303030] outline-none text-sm placeholder:text-neutral-600 focus:border-[#b66a3b] transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute cursor-pointer right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500 hover:text-white"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {!isSignup && (
              <div className="flex justify-end">
                <button
                  type="button"
                  className="text-xs text-[#d18a59] cursor-pointer hover:text-[#e9a875]"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-lg bg-[#a95425] cursor-pointer hover:bg-[#bd6331] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition shadow-lg shadow-orange-950/20"
            >
              {loading
                ? "Please wait..."
                : isSignup
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          <div className="mt-7 text-center text-sm text-neutral-500">
            {isSignup
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => switchMode(isSignup ? "login" : "signup")}
              className="ml-2 text-[#d18a59] hover:text-[#e9a875] font-medium cursor-pointer"
            >
              {isSignup ? "Sign in" : "Sign up"}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-neutral-600 mt-7">
          Your conversations. Your workspace. Your Lumora.
        </p>
      </div>
    </main>
  );
}
