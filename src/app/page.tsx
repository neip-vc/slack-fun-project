import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Hash, MessageSquare, Users, Zap } from "lucide-react";

export default async function LandingPage() {
  const user = await getCurrentUser();
  if (user) redirect("/workspace");

  return (
    <div className="min-h-screen bg-gradient-to-b from-slack-purple via-slack-purple-dark to-slack-bg">
      <nav className="flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-slack-purple" />
          </div>
          <span className="text-xl font-bold text-white">SlackFun</span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-white/80 hover:text-white transition-colors px-4 py-2"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="bg-white text-slack-purple font-semibold px-5 py-2.5 rounded-lg hover:bg-white/90 transition-colors"
          >
            Get Started Free
          </Link>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-8 pt-20 pb-32 text-center">
        <h1 className="text-6xl font-bold text-white leading-tight mb-6">
          Where work
          <br />
          <span className="bg-gradient-to-r from-slack-blue via-slack-green to-slack-yellow bg-clip-text text-transparent">
            happens
          </span>
        </h1>
        <p className="text-xl text-white/70 mb-10 max-w-2xl mx-auto">
          A beautifully crafted messaging platform. Real-time channels,
          threads, reactions, and everything you need to collaborate.
        </p>
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 bg-white text-slack-purple font-bold text-lg px-8 py-4 rounded-xl hover:bg-white/90 transition-all hover:scale-105 shadow-lg shadow-black/20"
        >
          <Zap className="w-5 h-5" />
          Try SlackFun Free
        </Link>

        <div className="grid grid-cols-3 gap-8 mt-24">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8">
            <div className="w-12 h-12 bg-slack-blue/20 rounded-xl flex items-center justify-center mb-4 mx-auto">
              <Hash className="w-6 h-6 text-slack-blue" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Channels</h3>
            <p className="text-white/50 text-sm">
              Organize conversations by topic, project, or team with dedicated channels.
            </p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8">
            <div className="w-12 h-12 bg-slack-green/20 rounded-xl flex items-center justify-center mb-4 mx-auto">
              <MessageSquare className="w-6 h-6 text-slack-green" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Real-time</h3>
            <p className="text-white/50 text-sm">
              Instant message delivery with live typing indicators and presence.
            </p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8">
            <div className="w-12 h-12 bg-slack-yellow/20 rounded-xl flex items-center justify-center mb-4 mx-auto">
              <Users className="w-6 h-6 text-slack-yellow" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Collaborate</h3>
            <p className="text-white/50 text-sm">
              Threads, reactions, and DMs to keep your team connected and productive.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
