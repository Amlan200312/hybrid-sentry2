import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Shield, Eye, EyeOff, Loader2 } from 'lucide-react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const LOCKOUT_SECONDS = 4 * 60 + 32

export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [lockout, setLockout] = useState(false)
  const [lockSeconds, setLockSeconds] = useState(LOCKOUT_SECONDS)
  const [sysInfo, setSysInfo] = useState(null)
  const usernameRef = useRef(null)

  useEffect(() => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    const user = localStorage.getItem('user') || sessionStorage.getItem('user')
    if (token && user) {
      try {
        const u = JSON.parse(user)
        if (u.role === 'monitor' || u.role === 'admin') navigate('/monitor', { replace: true })
        else navigate('/login', { replace: true })
      } catch { localStorage.clear(); sessionStorage.clear() }
    }
  }, [navigate])

  useEffect(() => {
    fetch(`${API}/api/system/setup-required`)
      .then(r => r.json())
      .then(data => setSysInfo(data))
      .catch(() => setSysInfo(null))
  }, [])

  useEffect(() => {
    if (!lockout) return
    if (lockSeconds <= 0) { setLockout(false); setAttempts(0); return }
    const t = setTimeout(() => setLockSeconds(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [lockout, lockSeconds])

  useEffect(() => { usernameRef.current?.focus() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() })
      })
      const data = await res.json()
      if (res.ok) {
        localStorage.clear()
        sessionStorage.clear()
        if (rememberMe) {
          localStorage.setItem('token', data.access_token)
          localStorage.setItem('user', JSON.stringify(data))
        } else {
          sessionStorage.setItem('token', data.access_token)
          sessionStorage.setItem('user', JSON.stringify(data))
        }
        setTimeout(() => {
          navigate('/monitor', { replace: true })
        }, 100)
      } else {
        const newAttempts = attempts + 1
        setAttempts(newAttempts)
        if (newAttempts >= 5) {
          setLockout(true)
          setLockSeconds(LOCKOUT_SECONDS)
        }
        setError(data.detail || 'Invalid username or password')
      }
    } catch {
      setError('Cannot reach server. Start backend first.')
    } finally {
      setLoading(false)
    }
  }

  function fmtLock(s) { return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}` }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d1117] p-4">
      <div className="bg-[#161b22] backdrop-blur-md border border-white/10 rounded-2xl p-8 w-full max-w-md shadow-xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-blue-500/10 mb-4">
            <Shield size={28} className="text-[#388bfd]" />
          </div>
          <h1 className="text-2xl font-bold text-white">Hybrid Sentry</h1>
          <p className="text-sm text-gray-400 mt-1">Sign in to the monitor dashboard</p>
        </div>

        {error && !lockout && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}
        {lockout && (
          <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg text-yellow-400 text-sm">
            Too many attempts. Locked for {fmtLock(lockSeconds)}.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-300 mb-1">Username</label>
            <input
              ref={usernameRef}
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 bg-[#0d1117] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#388bfd]"
              disabled={lockout || loading}
              autoComplete="username"
            />
          </div>

          <div className="mb-4 relative">
            <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 bg-[#0d1117] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#388bfd] pr-10"
              disabled={lockout || loading}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-9 text-gray-400 hover:text-white"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="flex items-center justify-between mb-6">
            <label className="flex items-center gap-2 text-sm text-gray-300">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#388bfd]"
              />
              Remember me
            </label>
            <span className="text-sm text-gray-500">Forgot password?</span>
          </div>

          <button
            type="submit"
            disabled={lockout || loading}
            className="w-full py-2 bg-[#388bfd] hover:bg-[#388bfd]/80 text-white font-semibold rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 size={18} className="animate-spin" />}
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => alert('Registration is temporarily disabled. Please contact an administrator.')}
            className="text-sm text-gray-400 hover:text-white transition"
          >
            Create an account
          </button>
        </div>

        <div className="mt-4 flex justify-center items-center gap-2 text-xs text-gray-500">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          {sysInfo ? 'Connected' : 'Server offline'}
        </div>
      </div>
    </div>
  )
}
