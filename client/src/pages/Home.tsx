import { Link } from 'react-router-dom';
import { Code2, Zap, Brain, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="relative max-w-7xl mx-auto">
      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-fade" />
        <div className="absolute -top-20 -right-32 h-72 w-72 rounded-full blur-3xl opacity-30 bg-gradient-to-br from-primary to-fuchsia-500 animate-float" />
      </div>

      {/* Hero Section */}
      <section className="text-center py-20">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-5xl font-extrabold tracking-tight mb-4"
        >
          <span className="bg-gradient-to-r from-primary via-indigo-500 to-fuchsia-500 bg-clip-text text-transparent animate-gradient-x">
            Welcome to CompileX
          </span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-xl text-gray-600 dark:text-gray-300 mb-8"
        >
          AI-Powered Online Multi-Language Compiler
        </motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <Link
            to="/editor"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-fuchsia-500 text-white px-8 py-3 rounded-lg font-semibold shadow-sm hover:shadow-md transition-all"
          >
            <Code2 className="h-5 w-5" />
            Start Coding
          </Link>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
        {[{
          Icon: Code2, title: 'Multi-Language', desc: 'Support for JavaScript, Python, C, C++, and TypeScript'
        }, {
          Icon: Brain, title: 'AI-Powered', desc: 'Get intelligent debugging and code suggestions'
        }, {
          Icon: Zap, title: 'Fast Execution', desc: 'Run code in isolated containers with speed'
        }, {
          Icon: Shield, title: 'Secure', desc: 'Sandboxed execution for safe code testing'
        }].map(({ Icon, title, desc }, idx) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, delay: idx * 0.05 }}
            whileHover={{ y: -4 }}
            className="backdrop-card rounded-xl p-6 bg-white/70 dark:bg-gray-900/40"
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-fuchsia-500 text-white mb-4 animate-glow">
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            <p className="text-gray-600 dark:text-gray-400">{desc}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );
}

