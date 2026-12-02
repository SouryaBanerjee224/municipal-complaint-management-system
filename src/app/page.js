import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-100">
      <nav className="bg-blue-950 text-white px-6 md:px-12 py-5 flex justify-between items-center shadow-lg">
        <div>
          <h1 className="text-2xl font-bold">🏛️ MCMS</h1>
          <p className="text-xs text-blue-200">
            Municipal Complaint Management System
          </p>
        </div>

        <Link
          href="/login"
          className="bg-white text-blue-950 px-5 py-2 rounded-lg font-semibold hover:bg-blue-100 transition"
        >
          Sign In
        </Link>
      </nav>

      <section className="bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 text-white px-6 py-24 md:py-32">
        <div className="max-w-6xl mx-auto text-center">
          <span className="inline-block bg-blue-800 border border-blue-600 px-4 py-2 rounded-full text-sm mb-6">
            Digital Governance • Better Public Services
          </span>

          <h2 className="text-4xl md:text-6xl font-bold leading-tight">
            Your Voice Matters.
            <br />
            Your City Matters.
          </h2>

          <p className="text-blue-100 text-lg md:text-xl max-w-2xl mx-auto mt-6 leading-relaxed">
            Report municipal issues, track complaint progress, and help build a
            cleaner, safer, and better-managed city.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-10">
            <Link
              href="/login"
              className="bg-white text-blue-950 px-8 py-4 rounded-lg font-bold hover:bg-blue-100 transition shadow-lg"
            >
              Submit a Complaint →
            </Link>

            <Link
              href="/login"
              className="border border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-800 transition"
            >
              Track Your Complaint
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-slate-950">How MCMS Works</h3>
          <p className="text-slate-600 mt-3">
            A simple and transparent way to report civic issues.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {[
            {
              icon: "📝",
              title: "Submit Complaints",
              description:
                "Citizens can report problems related to roads, garbage, water supply, drainage, and more.",
            },
            {
              icon: "🔍",
              title: "Track Progress",
              description:
                "Track complaint status and view updates provided by the concerned municipal department.",
            },
            {
              icon: "🏢",
              title: "Department Management",
              description:
                "Administrators can review complaints, assign departments, and update resolution status.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="bg-white p-8 rounded-2xl shadow-md border border-slate-200 text-center hover:shadow-lg transition"
            >
              <div className="text-5xl mb-5">{feature.icon}</div>
              <h4 className="text-xl font-bold text-slate-900">
                {feature.title}
              </h4>
              <p className="text-slate-600 mt-3 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-blue-50 border-y border-blue-100 px-6 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl font-bold text-slate-950">
            Together, Let's Improve Our City
          </h3>
          <p className="text-slate-600 mt-4">
            Participate in better civic governance by reporting local municipal
            issues through one centralized platform.
          </p>

          <Link
            href="/login"
            className="inline-block mt-7 bg-blue-800 hover:bg-blue-900 text-white px-8 py-3 rounded-lg font-semibold transition"
          >
            Get Started
          </Link>
        </div>
      </section>

      <footer className="bg-slate-950 text-slate-300 px-6 py-8 text-center">
        <h4 className="text-lg font-bold text-white">🏛️ MCMS</h4>
        <p className="text-sm mt-2">Municipal Complaint Management System</p>
        <p className="text-xs text-slate-500 mt-4">
          © 2026 MCMS. Academic Project Demonstration.
        </p>
      </footer>
    </main>
  );
}
