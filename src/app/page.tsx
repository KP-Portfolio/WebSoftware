import Link from "next/link";

const features = [
  {
    icon: "📄",
    title: "Document Translation",
    description:
      "Upload Word, PDF, HTML, and more. Get back a fully translated document.",
  },
  {
    icon: "🌍",
    title: "30+ Languages",
    description:
      "Translate between English, Spanish, French, German, Japanese, and many more.",
  },
  {
    icon: "☁️",
    title: "Cloud-Powered",
    description:
      "Azure Translator + AWS S3 ensure fast, secure, reliable translations.",
  },
  {
    icon: "🔑",
    title: "License-Based Access",
    description:
      "Use a license key to track and control your translation usage.",
  },
  {
    icon: "📦",
    title: "Translation History",
    description:
      "Access all your previous translations and re-download files anytime.",
  },
  {
    icon: "💳",
    title: "Simple Billing",
    description:
      "Pay only for what you use with Square-powered secure payments.",
  },
];

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-16">
        <div className="text-6xl mb-4">🌐</div>
        <h1 className="text-5xl font-extrabold text-gray-900 mb-4">
          Translate Genie Web
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
          Professional document translation powered by Azure AI. Upload your
          files, translate them instantly into 30+ languages, and download the
          results—all in the cloud.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/upload"
            className="px-8 py-3 bg-indigo-600 text-white rounded-lg font-semibold text-lg hover:bg-indigo-700 transition-colors shadow-md"
          >
            Start Translating →
          </Link>
          <Link
            href="/account"
            className="px-8 py-3 bg-white text-indigo-600 border-2 border-indigo-600 rounded-lg font-semibold text-lg hover:bg-indigo-50 transition-colors"
          >
            Manage Account
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-3">{feature.icon}</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {feature.title}
            </h3>
            <p className="text-gray-600 text-sm">{feature.description}</p>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="bg-indigo-600 rounded-2xl p-10 text-center text-white">
        <h2 className="text-3xl font-bold mb-3">Ready to get started?</h2>
        <p className="text-indigo-100 mb-6 text-lg">
          Enter your license key and upload your first document today.
        </p>
        <Link
          href="/upload"
          className="inline-block px-8 py-3 bg-white text-indigo-600 rounded-lg font-semibold text-lg hover:bg-indigo-50 transition-colors"
        >
          Upload a Document →
        </Link>
      </div>
    </div>
  );
}
