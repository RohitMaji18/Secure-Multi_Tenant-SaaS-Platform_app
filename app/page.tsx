"use client";
import React from "react";

function DemoButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className="inline-block bg-white/10 hover:bg-white/20 text-white px-5 py-2 rounded-md mr-3 border border-white/10"
    >
      {children}
    </a>
  );
}

function AnalyticsPreview() {
  return (
    <div className="bg-slate-800 rounded-lg p-6">
      <h3 className="text-white font-semibold mb-4">Weekly Usage</h3>
      <div className="w-full h-36 bg-linear-to-b from-slate-700 to-slate-800 rounded-md p-4">
        <svg viewBox="0 0 100 40" className="w-full h-full">
          <rect x="5" y="10" width="10" height="30" fill="#60a5fa" />
          <rect x="22" y="5" width="10" height="35" fill="#60a5fa" />
          <rect x="39" y="14" width="10" height="26" fill="#60a5fa" />
          <rect x="56" y="3" width="10" height="37" fill="#60a5fa" />
          <rect x="73" y="18" width="10" height="22" fill="#60a5fa" />
        </svg>
      </div>
      <div className="mt-4 text-slate-300 text-sm">
        Total actions last 7 days: <strong className="text-white">1,248</strong>
      </div>
    </div>
  );
}

function UsersPreview() {
  const users = [
    { name: "Alex", role: "Admin" },
    { name: "Maya", role: "User" },
    { name: "Sam", role: "User" },
  ];
  return (
    <div className="bg-slate-800 rounded-lg p-6">
      <h3 className="text-white font-semibold mb-4">Team</h3>
      <ul className="space-y-3">
        {users.map((u) => (
          <li key={u.name} className="flex items-center">
            <div className="w-9 h-9 bg-white/10 rounded-full mr-3 flex items-center justify-center text-white">
              {u.name[0]}
            </div>
            <div>
              <div className="text-white">{u.name}</div>
              <div className="text-slate-300 text-sm">{u.role}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BrandingPreview() {
  return (
    <div className="bg-slate-800 rounded-lg p-6 flex items-center justify-between">
      <div>
        <h3 className="text-white font-semibold mb-2">Branding</h3>
        <div className="flex items-center">
          <div className="w-12 h-12 bg-white/10 rounded-md mr-4 flex items-center justify-center text-white">
            Logo
          </div>
          <div>
            <div className="text-white">Acme Corp</div>
            <div className="text-slate-300 text-sm">Primary color</div>
          </div>
        </div>
      </div>
      <div className="flex space-x-3">
        <div
          className="w-8 h-8 rounded-full"
          style={{ background: "#3b82f6" }}
        />
        <div
          className="w-8 h-8 rounded-full"
          style={{ background: "#06b6d4" }}
        />
        <div
          className="w-8 h-8 rounded-full"
          style={{ background: "#10b981" }}
        />
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold mb-3">
              Secure Multi-Tenant SaaS
            </h1>
            <p className="text-slate-300 max-w-2xl">
              A demo preview of the app UI — branding, team, and analytics. Use
              the demo tenant to explore the full product.
            </p>
            <div className="mt-6">
              <DemoButton href="/login">Login</DemoButton>
              <DemoButton href="/register">Register</DemoButton>
              <a
                href="/api/tenants/demo/create"
                className="inline-block ml-3 text-sm text-slate-300 underline"
              >
                Create Demo Tenant
              </a>
            </div>
          </div>
          <div className="text-right text-slate-400 hidden md:block">
            Preview Mode
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <AnalyticsPreview />
            <div className="grid grid-cols-2 gap-6">
              <UsersPreview />
              <BrandingPreview />
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-800 rounded-lg p-6">
              <h3 className="text-white font-semibold mb-3">Quick Actions</h3>
              <ul className="text-slate-300 space-y-2 text-sm">
                <li> Invite users</li>
                <li> Upload logo</li>
                <li> Change theme color</li>
                <li> View analytics reports</li>
              </ul>
            </div>

            <div className="bg-slate-800 rounded-lg p-6">
              <h3 className="text-white font-semibold mb-3">Recent Activity</h3>
              <ul className="text-slate-300 text-sm space-y-2">
                <li> Demo admin logged in — 2h ago</li>
                <li> User created — 1d ago</li>
                <li> Weekly report generated — 3d ago</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-8 my-8">
          <h2 className="text-2xl font-bold text-white mb-6">Key Features</h2>
          <div className="space-y-4 text-slate-300">
            <p>
              {" "}
              <span className="font-semibold">
                Multi-Tenant Isolation:
              </span>{" "}
              Subdomain and header-based tenant identification
            </p>
            <p>
              {" "}
              <span className="font-semibold">Data Isolation:</span> MongoDB
              schemas with tenantId and compound indices
            </p>
            <p>
              {" "}
              <span className="font-semibold">Authentication:</span> JWT tokens
              with role-based access control
            </p>
            <p>
              {" "}
              <span className="font-semibold">Custom Branding:</span> Logo
              uploads and color theming per tenant
            </p>
            <p>
              {" "}
              <span className="font-semibold">AI Analytics:</span> Weekly
              reports with OpenAI/Claude insights
            </p>
          </div>
        </div>

        <div className="bg-linear-to-r from-blue-600 to-blue-700 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-blue-100 mb-8">
            All code is production-ready and includes comprehensive
            documentation.
          </p>
          <a
            href="#documentation"
            className="inline-block bg-white text-blue-600 font-semibold px-8 py-3 rounded-lg hover:bg-blue-50 transition"
          >
            View Full Documentation
          </a>
        </div>
      </div>
    </div>
  );
}
