import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bug,
  CloudSun,
  Droplets,
  Globe,
  IndianRupee,
  Landmark,
  Mic,
  ShieldCheck,
  Sprout,
  Wheat,
} from "lucide-react";

const FEATURES = [
  {
    title: "AI Crop Guidance",
    description:
      "Evidence-based cultivation advice grounded in verified agricultural manuals.",
    icon: Wheat,
  },
  {
    title: "Disease & Pest Management",
    description:
      "Identify pest symptoms and integrated pest management practices safely.",
    icon: Bug,
  },
  {
    title: "Soil Management",
    description:
      "Guidance on soil health, nutrient balance, and sustainable land care.",
    icon: Sprout,
  },
  {
    title: "Irrigation Guidance",
    description:
      "Water-saving scheduling and crop stage irrigation best practices.",
    icon: Droplets,
  },
  {
    title: "Weather Information",
    description:
      "Dedicated weather dashboard ready for live meteorological API integration.",
    icon: CloudSun,
  },
  {
    title: "Mandi Price Information",
    description:
      "Structured market price view designed for live agricultural market feeds.",
    icon: IndianRupee,
  },
  {
    title: "Government Schemes",
    description:
      "Search verified farmer welfare schemes and eligibility details.",
    icon: Landmark,
  },
  {
    title: "Multilingual Voice Assistant",
    description:
      "Ask questions by voice and hear answers in English, Tamil, Hindi, or Kannada.",
    icon: Mic,
  },
];

const STEPS = [
  {
    step: "01",
    title: "Ask a farming question",
    description:
      "Type or speak your question in English, Tamil, Hindi, or Kannada.",
  },
  {
    step: "02",
    title: "AI searches trusted documents",
    description:
      "ChromaDB retrieves relevant passages from verified agricultural guides.",
  },
  {
    step: "03",
    title: "AI generates an evidence-based answer",
    description:
      "Groq LLM synthesizes a clear, farmer-friendly answer with source citations.",
  },
  {
    step: "04",
    title: "Farmer receives guidance",
    description:
      "Read the cited response or listen to synthesized speech in your language.",
  },
];

const LANGUAGES = [
  { name: "English", native: "English", script: "Global Agricultural Guidance" },
  { name: "Tamil", native: "தமிழ்", script: "தமிழ் மொழி விவசாய வழிகாட்டல்" },
  { name: "Hindi", native: "हिन्दी", script: "हिन्दी कृषि मार्गदर्शन" },
  { name: "Kannada", native: "ಕನ್ನಡ", script: "ಕನ್ನಡ ಕೃಷಿ ಮಾರ್ಗದರ್ಶನ" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAF5] text-gray-800">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-green-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#166534] text-white">
              <Sprout className="h-6 w-6" />
            </div>
            <span className="text-lg font-bold text-[#166534]">
              Smart Farming AI
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-gray-700 md:flex">
            <a href="#home" className="hover:text-[#166534]">
              Home
            </a>
            <a href="#features" className="hover:text-[#166534]">
              Features
            </a>
            <a href="#about" className="hover:text-[#166534]">
              About
            </a>
            <a href="#contact" className="hover:text-[#166534]">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[#166534] hover:bg-green-50"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-[#166534] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14532D]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="home"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#166534] shadow-sm">
              <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
              Evidence-Based Multilingual Agricultural RAG
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-[#14532D] sm:text-5xl">
              Smart Farming Starts with AI
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-gray-600">
              Your intelligent agricultural assistant for crop guidance, disease
              management, soil health, and farming decisions.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-[#14532D]"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-xl border border-green-200 bg-white px-6 py-3.5 text-base font-semibold text-[#166534] transition hover:bg-green-50"
              >
                Explore Features
              </a>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="rounded-2xl bg-[#F8FAF5] p-6 border border-green-100">
              <div className="flex items-center justify-between border-b border-green-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#166534] text-white">
                    <Sprout className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#14532D]">
                      Multilingual RAG Assistant
                    </p>
                    <p className="text-xs text-gray-500">
                      Grounded in Verified Agricultural Sources
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#166534]">
                  4 Languages
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#166534] px-4 py-3 text-sm text-white">
                  நெல் பயிரில் முக்கியமான பூச்சிகள் எவை?
                </div>
                <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-green-100 bg-white px-4 py-3 text-sm text-gray-700 shadow-sm">
                  <p>
                    Retrieves verified crop protection guidance in Tamil with
                    exact source citations and optional voice playback.
                  </p>
                  <div className="mt-2.5 flex items-center gap-2 text-xs font-medium text-[#166534]">
                    <BookOpen className="h-3.5 w-3.5" />
                    Source-grounded • Zero fabricated advice
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="border-t border-green-100 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-[#14532D]">
              Built for Modern Farmers
            </h2>
            <p className="mt-3 text-gray-600">
              Comprehensive agricultural support powered by Retrieval-Augmented
              Generation and multilingual speech technology.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-green-100 bg-[#F8FAF5] p-6 transition hover:border-green-300 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#14532D]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-[#14532D]">How It Works</h2>
          <p className="mt-3 text-gray-600">
            Four simple steps from a farmer&apos;s question to cited guidance.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm"
            >
              <span className="inline-block rounded-lg bg-[#FEF9C3] px-3 py-1 text-xs font-bold text-[#14532D]">
                Step {item.step}
              </span>
              <h3 className="mt-4 text-base font-semibold text-[#14532D]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-gray-600">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Supported Languages */}
      <section className="border-y border-green-100 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
              <Globe className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-3xl font-bold text-[#14532D]">
              Supported Languages
            </h2>
            <p className="mt-2 max-w-xl text-gray-600">
              Farmers can interact seamlessly in their preferred regional
              language across text and voice.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LANGUAGES.map((lang) => (
              <div
                key={lang.name}
                className="rounded-2xl border border-green-100 bg-[#F8FAF5] p-6 text-center"
              >
                <p className="text-2xl font-bold text-[#166534]">{lang.native}</p>
                <p className="mt-1 text-sm font-semibold text-gray-700">
                  {lang.name}
                </p>
                <p className="mt-2 text-xs text-gray-500">{lang.script}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-green-100 bg-white p-8 shadow-sm sm:p-10">
          <h2 className="text-2xl font-bold text-[#14532D]">
            About Smart Farming AI
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-gray-600">
            AI-Driven Smart Farming Assistant with Multilingual Agricultural
            Guidance and Farmer Support combines a ChromaDB vector knowledge
            base, Groq LLM reasoning, Groq Whisper Speech-to-Text, and Sarvam AI
            Text-to-Speech. Every answer is strictly grounded in verified
            agricultural reference documents with source citations, never
            inventing pesticide dosages or unverified advice.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer
        id="contact"
        className="border-t border-green-100 bg-[#14532D] text-white"
      >
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <div className="flex items-center gap-2">
              <Sprout className="h-5 w-5 text-[#22C55E]" />
              <span className="font-bold">Smart Farming AI</span>
            </div>
            <p className="mt-2 text-sm text-green-100">
              Multilingual Agricultural Guidance &amp; Farmer Support Platform
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-green-100">
            <a href="#home" className="hover:text-white">
              Home
            </a>
            <a href="#features" className="hover:text-white">
              Features
            </a>
            <a href="#about" className="hover:text-white">
              About
            </a>
            <Link href="/login" className="hover:text-white">
              Login
            </Link>
            <Link href="/signup" className="hover:text-white">
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
